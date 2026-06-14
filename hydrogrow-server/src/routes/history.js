const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { requireAuth } = require('../middleware/authMiddleware');

// GET /api/history/sensors?systemId=hydrogrow-001&range=24h
router.get('/sensors', requireAuth, async (req, res) => {
  try {
    const { systemId = 'hydrogrow-001', range = '24h', limit = 1000 } = req.query;

    const rangeMap = {
      '1h': '1 hour',
      '6h': '6 hours',
      '24h': '24 hours',
      '7d': '7 days',
      '30d': '30 days',
      '90d': '90 days'
    };

    const interval = rangeMap[range] || '24 hours';

    // For longer ranges, use hourly averages
    let query, params;
    if (['7d', '30d', '90d'].includes(range)) {
      query = `
        SELECT
          DATE_TRUNC('hour', recorded_at) AS time,
          ROUND(AVG(ph)::numeric, 2) AS ph,
          ROUND(AVG(tds)::numeric, 0) AS tds,
          ROUND(AVG(water_temp)::numeric, 1) AS water_temp,
          ROUND(AVG(humidity)::numeric, 1) AS humidity,
          ROUND(AVG(air_temp)::numeric, 1) AS air_temp,
          COUNT(*) AS samples
        FROM sensor_history
        WHERE system_id = $1
          AND recorded_at >= NOW() - INTERVAL '${interval}'
        GROUP BY time
        ORDER BY time ASC
        LIMIT $2
      `;
    } else {
      query = `
        SELECT
          recorded_at AS time,
          ph, tds, water_temp, humidity, air_temp
        FROM sensor_history
        WHERE system_id = $1
          AND recorded_at >= NOW() - INTERVAL '${interval}'
        ORDER BY recorded_at ASC
        LIMIT $2
      `;
    }

    params = [systemId, parseInt(limit)];
    const result = await db.query(query, params);
    res.json({ data: result.rows, count: result.rowCount, range });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/history/equipment?systemId=hydrogrow-001&type=pump
router.get('/equipment', requireAuth, async (req, res) => {
  try {
    const {
      systemId = 'hydrogrow-001',
      type,
      equipKey,
      range = '24h',
      page = 1,
      limit = 50
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const rangeMap = { '24h': '24 hours', '7d': '7 days', '30d': '30 days' };
    const interval = rangeMap[range] || '24 hours';

    let whereClause = `WHERE system_id = $1 AND logged_at >= NOW() - INTERVAL '${interval}'`;
    const params = [systemId];

    if (type) {
      params.push(type);
      whereClause += ` AND trigger_type = $${params.length}`;
    }
    if (equipKey) {
      params.push(equipKey);
      whereClause += ` AND equipment_key = $${params.length}`;
    }

    const result = await db.query(`
      SELECT
        id, equipment_key, equipment_name, action,
        value, trigger_type, trigger_by, duration_seconds,
        notes, logged_at
      FROM equipment_logs
      ${whereClause}
      ORDER BY logged_at DESC
      LIMIT ${parseInt(limit)} OFFSET ${offset}
    `, params);

    const countResult = await db.query(
      `SELECT COUNT(*) FROM equipment_logs ${whereClause}`,
      params
    );

    res.json({
      data: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/history/sensor — Save sensor reading (called by archiver job)
router.post('/sensor', requireAuth, async (req, res) => {
  try {
    const {
      systemId, ph, tds, waterTemp,
      humidity, airTemp, lightOn
    } = req.body;

    const result = await db.query(`
      INSERT INTO sensor_history
        (system_id, ph, tds, water_temp, humidity, air_temp, light_on)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, recorded_at
    `, [systemId, ph, tds, waterTemp, humidity, airTemp, lightOn ?? true]);

    res.json({ success: true, id: result.rows[0].id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/history/equipment-log
router.post('/equipment-log', requireAuth, async (req, res) => {
  try {
    const {
      systemId, equipmentKey, equipmentName,
      action, value, triggerType, triggerBy,
      durationSeconds, notes
    } = req.body;

    const result = await db.query(`
      INSERT INTO equipment_logs
        (system_id, equipment_key, equipment_name, action,
         value, trigger_type, trigger_by, duration_seconds, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, logged_at
    `, [
      systemId, equipmentKey, equipmentName,
      action, value, triggerType || 'auto',
      triggerBy || 'system', durationSeconds, notes
    ]);

    res.json({ success: true, id: result.rows[0].id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/history/stats — Summary statistics
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const { systemId = 'hydrogrow-001', range = '24h' } = req.query;
    const rangeMap = { '24h': '24 hours', '7d': '7 days', '30d': '30 days' };
    const interval = rangeMap[range] || '24 hours';

    const stats = await db.query(`
      SELECT
        ROUND(AVG(ph)::numeric, 2) AS avg_ph,
        ROUND(MIN(ph)::numeric, 2) AS min_ph,
        ROUND(MAX(ph)::numeric, 2) AS max_ph,
        ROUND(AVG(tds)::numeric, 0) AS avg_tds,
        ROUND(MIN(tds)::numeric, 0) AS min_tds,
        ROUND(MAX(tds)::numeric, 0) AS max_tds,
        ROUND(AVG(water_temp)::numeric, 1) AS avg_water_temp,
        ROUND(AVG(humidity)::numeric, 1) AS avg_humidity,
        ROUND(AVG(air_temp)::numeric, 1) AS avg_air_temp,
        COUNT(*) AS total_readings
      FROM sensor_history
      WHERE system_id = $1
        AND recorded_at >= NOW() - INTERVAL '${interval}'
    `, [systemId]);

    const doseStats = await db.query(`
      SELECT
        equipment_key,
        equipment_name,
        COUNT(*) AS total_activations,
        SUM(duration_seconds) AS total_seconds
      FROM equipment_logs
      WHERE system_id = $1
        AND logged_at >= NOW() - INTERVAL '${interval}'
        AND action IN ('ON', 'DOSE')
      GROUP BY equipment_key, equipment_name
      ORDER BY total_activations DESC
    `, [systemId]);

    res.json({
      sensors: stats.rows[0],
      equipment: doseStats.rows,
      range
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;