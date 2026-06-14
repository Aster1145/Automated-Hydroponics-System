const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { error: 'Too many requests' }
});
app.use(limiter);
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'HydroGrow API',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()) + 's',
    firebase: require('firebase-admin').apps.length > 0 ? 'connected' : 'dev-mode',
    node: process.version
  });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const db = require('./db/connection');
    const result = await db.query('SELECT NOW() as time, current_database() as db');
    res.json({
      status: 'ok',
      database: result.rows[0].db,
      time: result.rows[0].time
    });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

try {
  app.use('/api/history', require('./routes/history'));
  console.log('✅ Routes: /api/history loaded');
} catch (e) {
  console.warn('⚠️  History routes error:', e);
}

try {
  app.use('/api/sensors', require('./routes/sensors'));
  console.log('✅ Routes: /api/sensors loaded');
} catch (e) {
  console.warn('⚠️  Sensors routes skipped:', e.message);
}

try {
  app.use('/api/auth', require('./routes/auth'));
  console.log('✅ Routes: /api/auth loaded');
} catch (e) {
  console.warn('⚠️  Auth routes skipped:', e.message);
}

app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log('');
  console.log('🌿 HydroGrow Server running on port ' + PORT);
  console.log('   Health:  http://localhost:' + PORT + '/health');
  console.log('   Test DB: http://localhost:' + PORT + '/api/test-db');
  console.log('');
});

require('./jobs/archiver');
