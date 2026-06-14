const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

if (!admin.apps || admin.apps.length === 0) {
  const possiblePaths = [
    path.resolve(__dirname, '../../serviceAccountKey.json'),
    path.resolve(__dirname, '../serviceAccountKey.json'),
    path.resolve(process.cwd(), 'serviceAccountKey.json'),
    path.resolve(process.cwd(), '../serviceAccountKey.json')
  ];

  let keyPath = null;
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      keyPath = p;
      break;
    }
  }

  if (keyPath) {
    try {
      const serviceAccount = require(keyPath);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: process.env.FIREBASE_DATABASE_URL ||
          'https://hydrogrow-pro-default-rtdb.asia-southeast1.firebasedatabase.app'
      });
      console.log('✅ Firebase Admin initialized from:', keyPath);
    } catch (e) {
      console.warn('⚠️  Firebase Admin init error:', e.message);
      initDevMode();
    }
  } else {
    console.warn('⚠️  serviceAccountKey.json not found in any location');
    console.warn('   Searched:', possiblePaths);
    initDevMode();
  }
}

function initDevMode() {
  console.warn('   Running in DEV bypass mode');
}

async function requireAuth(req, res, next) {
  if (!admin.apps || admin.apps.length === 0) {
    req.user = { uid: 'dev-user', email: 'dev@hydrogrow.local' };
    return next();
  }
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    const token = authHeader.split('Bearer ')[1];
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    req.uid = decoded.uid;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { requireAuth, admin };
