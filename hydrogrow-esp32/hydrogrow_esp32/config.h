#pragma once

// ─── WiFi ────────────────────────────────────────────────────
#define WIFI_SSID       "YOUR_WIFI_SSID"
#define WIFI_PASSWORD   "YOUR_WIFI_PASSWORD"

// ─── Firebase ────────────────────────────────────────────────
#define FIREBASE_HOST   "hydrogrow-pro-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH   "YOUR_FIREBASE_DATABASE_SECRET"
// (Get from Firebase Console → Project Settings → Service Accounts → Database secrets)

// ─── System ──────────────────────────────────────────────────
#define SYSTEM_ID       "hydrogrow-001"

// ─── Sensor Pins ─────────────────────────────────────────────
#define PH_SENSOR_PIN       34   // Analog - pH sensor
#define TDS_SENSOR_PIN      35   // Analog - TDS sensor
#define WATER_TEMP_PIN      4    // OneWire - DS18B20
#define DHT_PIN             5    // DHT22 - Air temp & humidity
#define DHT_TYPE            DHT22

// ─── Serial to Arduino ───────────────────────────────────────
#define SERIAL_BAUD         9600
#define ARDUINO_RX_PIN      16   // ESP32 RX2
#define ARDUINO_TX_PIN      17   // ESP32 TX2

// ─── Calibration ─────────────────────────────────────────────
#define PH_NEUTRAL_VOLTAGE    2.5     // Voltage at pH 7.0
#define PH_ACID_VOLTAGE       2.032   // Voltage at pH 4.0
#define TDS_VREF              3.3     // Reference voltage
#define TDS_SCOEF             0.5     // Temperature coefficient

// ─── Timing ──────────────────────────────────────────────────
#define SENSOR_READ_INTERVAL  5000    // ms between sensor reads
#define FIREBASE_SEND_INTERVAL 5000   // ms between Firebase updates
#define COMMAND_CHECK_INTERVAL 1000   // ms between command checks