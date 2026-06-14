-- Create database
CREATE DATABASE hydrogrow;
\c hydrogrow;

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "timescaledb"; -- optional but great for time-series

-- ─── USERS ────────────────────────────────────────────────────
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid VARCHAR(128) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- ─── SYSTEMS ──────────────────────────────────────────────────
CREATE TABLE systems (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner_uid VARCHAR(128) REFERENCES users(firebase_uid),
  location VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  active_crop VARCHAR(100),
  active_stage VARCHAR(100),
  auto_mode BOOLEAN DEFAULT TRUE
);

-- Insert default system
INSERT INTO systems (id, name, owner_uid, location)
VALUES ('hydrogrow-001', 'Main Grow Room', NULL, 'Room 1');

-- ─── SENSOR HISTORY (time-series) ────────────────────────────
CREATE TABLE sensor_history (
  id BIGSERIAL PRIMARY KEY,
  system_id VARCHAR(100) REFERENCES systems(id),
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  ph DECIMAL(4,2),
  tds INTEGER,
  water_temp DECIMAL(5,2),
  humidity DECIMAL(5,2),
  air_temp DECIMAL(5,2),
  light_on BOOLEAN DEFAULT TRUE
);

-- Create index for fast time-range queries
CREATE INDEX idx_sensor_history_system_time
ON sensor_history (system_id, recorded_at DESC);

-- ─── EQUIPMENT LOGS ───────────────────────────────────────────
CREATE TABLE equipment_logs (
  id BIGSERIAL PRIMARY KEY,
  system_id VARCHAR(100) REFERENCES systems(id),
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  equipment_key VARCHAR(100) NOT NULL,
  equipment_name VARCHAR(255),
  action VARCHAR(50) NOT NULL, -- 'ON', 'OFF', 'DOSE', 'SPEED'
  value VARCHAR(100),          -- speed%, ml, seconds
  trigger_type VARCHAR(50),    -- 'auto', 'manual', 'schedule'
  trigger_by VARCHAR(100),     -- user email or 'system'
  duration_seconds INTEGER,
  notes TEXT
);

CREATE INDEX idx_equipment_logs_system_time
ON equipment_logs (system_id, logged_at DESC);

-- ─── ALERTS ───────────────────────────────────────────────────
CREATE TABLE alerts (
  id BIGSERIAL PRIMARY KEY,
  system_id VARCHAR(100) REFERENCES systems(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  alert_type VARCHAR(50),      -- 'warning', 'critical', 'info'
  sensor VARCHAR(100),         -- 'ph', 'tds', 'temp'
  message TEXT,
  value DECIMAL(10,2),
  threshold_min DECIMAL(10,2),
  threshold_max DECIMAL(10,2),
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ
);

-- ─── CROP CYCLES ──────────────────────────────────────────────
CREATE TABLE crop_cycles (
  id BIGSERIAL PRIMARY KEY,
  system_id VARCHAR(100) REFERENCES systems(id),
  crop_key VARCHAR(100) NOT NULL,
  crop_name VARCHAR(255) NOT NULL,
  stage VARCHAR(100) NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  notes TEXT
);

-- ─── VIEWS for easy queries ───────────────────────────────────

-- Latest sensor reading per system
CREATE VIEW latest_sensors AS
SELECT DISTINCT ON (system_id)
  system_id, ph, tds, water_temp, humidity, air_temp, recorded_at
FROM sensor_history
ORDER BY system_id, recorded_at DESC;

-- Hourly averages
CREATE VIEW hourly_averages AS
SELECT
  system_id,
  DATE_TRUNC('hour', recorded_at) AS hour,
  ROUND(AVG(ph)::numeric, 2) AS avg_ph,
  ROUND(AVG(tds)::numeric, 0) AS avg_tds,
  ROUND(AVG(water_temp)::numeric, 1) AS avg_water_temp,
  ROUND(AVG(humidity)::numeric, 1) AS avg_humidity,
  ROUND(AVG(air_temp)::numeric, 1) AS avg_air_temp,
  COUNT(*) AS reading_count
FROM sensor_history
GROUP BY system_id, hour
ORDER BY hour DESC;