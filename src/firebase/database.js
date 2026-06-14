import {
  ref,
  set,
  onValue,
  off,
  push,
  update,
  serverTimestamp,
  query,
  limitToLast,
  orderByChild
} from 'firebase/database';
import { database } from './config';

export const writeSensorData = async (systemId, sensorData) => {
  try {
    await set(ref(database, 'systems/' + systemId + '/sensors'), {
      ...sensorData,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const subscribeSensorData = (systemId, callback) => {
  const sensorRef = ref(database, 'systems/' + systemId + '/sensors');
  onValue(sensorRef, (snapshot) => {
    const data = snapshot.val();
    if (data) callback(data);
  });
  return () => off(sensorRef);
};

export const sendCommand = async (systemId, equipmentKey, value) => {
  try {
    await update(ref(database, 'systems/' + systemId + '/commands'), {
      [equipmentKey]: {
        value,
        timestamp: serverTimestamp(),
        source: 'dashboard'
      }
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const subscribeCommandAck = (systemId, callback) => {
  const ackRef = ref(database, 'systems/' + systemId + '/ack');
  onValue(ackRef, (snapshot) => {
    const data = snapshot.val();
    if (data) callback(data);
  });
  return () => off(ackRef);
};

export const subscribeEquipmentStatus = (systemId, callback) => {
  const equipRef = ref(database, 'systems/' + systemId + '/equipment');
  onValue(equipRef, (snapshot) => {
    const data = snapshot.val();
    if (data) callback(data);
  });
  return () => off(equipRef);
};

export const writeSystemConfig = async (systemId, config) => {
  try {
    await update(ref(database, 'systems/' + systemId + '/config'), {
      ...config,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const subscribeSystemConfig = (systemId, callback) => {
  const configRef = ref(database, 'systems/' + systemId + '/config');
  onValue(configRef, (snapshot) => {
    const data = snapshot.val();
    if (data) callback(data);
  });
  return () => off(configRef);
};

export const writeAlert = async (systemId, alert) => {
  try {
    await push(ref(database, 'systems/' + systemId + '/alerts'), {
      ...alert,
      timestamp: serverTimestamp(),
      read: false
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const subscribeAlerts = (systemId, callback) => {
  const alertsRef = query(
    ref(database, 'systems/' + systemId + '/alerts'),
    orderByChild('timestamp'),
    limitToLast(50)
  );
  onValue(alertsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const alerts = Object.entries(data).map(([id, val]) => ({ id, ...val }));
      callback(alerts.reverse());
    }
  });
  return () => off(alertsRef);
};

export const pushLog = async (systemId, log) => {
  try {
    await push(ref(database, 'systems/' + systemId + '/logs'), {
      ...log,
      timestamp: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const subscribeLogs = (systemId, callback) => {
  const logsRef = query(
    ref(database, 'systems/' + systemId + '/logs'),
    orderByChild('timestamp'),
    limitToLast(100)
  );
  onValue(logsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const logs = Object.entries(data).map(([id, val]) => ({ id, ...val }));
      callback(logs.reverse());
    }
  });
  return () => off(logsRef);
};
