const cron = require('node-cron');
require('dotenv').config();

const SYSTEM_ID = process.env.SYSTEM_ID || 'hydrogrow-001';
const DB_URL = process.env.FIREBASE_DATABASE_URL ||
  'https://hydrogrow-pro-default-rtdb.asia-southeast1.firebasedatabase.app';

let adminRef = null;
let dbRef = null;

function initArchiver() {
  try {
    const { admin } = require('../middleware/authMiddleware');
    const db = require('../db/connection');
    if (admin && admin.apps && admin.apps.length) {
      adminRef = admin;
      dbRef = db;
      console.log('✅ Archiver ready');
    } else {
      console.warn('⚠️  Archiver: Firebase Admin not ready yet');
    }
  } catch (e) {
    console.warn('⚠️  Archiver init failed:', e.message);
  }
}

setTimeout(initArchiver, 3000);

cron.schedule('*/5 * * * *', async () => {
  if (!adminRef || !dbRef) return;
  try {
    const snapshot = await adminRef
      .database()
      .ref(`systems/${SYSTEM_ID}/sensors`)
      .once('value');

    const data = snapshot.val();
    if (!data) {
      console.log('No sensor data to archive');
      return;
    }

    await dbRef.query(`
      INSERT INTO sensor_history
        (system_id, ph, tds, water_temp, humidity, air_temp, light_on)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
      SYSTEM_ID,
      parseFloat(data.ph) || null,
      parseInt(data.tds) || null,
      parseFloat(data.waterTemp) || null,
      parseFloat(data.humidity) || null,
      parseFloat(data.airTemp) || null,
      data.lightOn !== undefined ? data.lightOn : true
    ]);

    console.log(`📦 Archived sensor data — ${new Date().toLocaleTimeString()}`);
  } catch (error) {
    console.error('❌ Archiver error:', error.message);
  }
});

cron.schedule('0 * * * *', async () => {
  if (!adminRef) return;
  try {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const snapshot = await adminRef
      .database()
      .ref(`systems/${SYSTEM_ID}/logs`)
      .orderByChild('timestamp')
      .endAt(cutoff)
      .once('value');

    const old = snapshot.val();
    if (!old) return;

    const updates = {};
    Object.keys(old).forEach(k => { updates[k] = null; });
    await adminRef.database()
      .ref(`systems/${SYSTEM_ID}/logs`)
      .update(updates);

    console.log(`🧹 Cleaned ${Object.keys(old).length} old log entries`);
  } catch (error) {
    console.error('❌ Cleanup error:', error.message);
  }
});

console.log('⏰ Archiver cron jobs scheduled');