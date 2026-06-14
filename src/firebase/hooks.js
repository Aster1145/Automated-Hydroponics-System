import { useState, useEffect } from 'react';
import {
  subscribeSensorData,
  subscribeEquipmentStatus,
  subscribeSystemConfig,
  subscribeAlerts,
  subscribeLogs,
  subscribeCommandAck
} from './database';
import { onAuthChange } from './auth';

export const SYSTEM_ID = 'hydrogrow-001';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = onAuthChange((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);
  return { user, loading };
}

export function useLiveSensors(systemId) {
  const id = systemId || SYSTEM_ID;
  const [sensors, setSensors] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  useEffect(() => {
    let timeoutId;
    const unsubscribe = subscribeSensorData(id, (data) => {
      setSensors(data);
      setConnected(true);
      setLastUpdated(new Date());
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => setConnected(false), 20000);
    });
    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, [id]);
  return { sensors, connected, lastUpdated };
}

export function useLiveEquipment(systemId) {
  const id = systemId || SYSTEM_ID;
  const [equipment, setEquipment] = useState(null);
  useEffect(() => {
    const unsubscribe = subscribeEquipmentStatus(id, setEquipment);
    return unsubscribe;
  }, [id]);
  return { equipment };
}

export function useSystemConfig(systemId) {
  const id = systemId || SYSTEM_ID;
  const [config, setConfig] = useState(null);
  useEffect(() => {
    const unsubscribe = subscribeSystemConfig(id, setConfig);
    return unsubscribe;
  }, [id]);
  return { config };
}

export function useAlerts(systemId) {
  const id = systemId || SYSTEM_ID;
  const [alerts, setAlerts] = useState([]);
  useEffect(() => {
    const unsubscribe = subscribeAlerts(id, setAlerts);
    return unsubscribe;
  }, [id]);
  return { alerts };
}

export function useLiveLogs(systemId) {
  const id = systemId || SYSTEM_ID;
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    const unsubscribe = subscribeLogs(id, setLogs);
    return unsubscribe;
  }, [id]);
  return { logs };
}

export function useCommandAck(systemId) {
  const id = systemId || SYSTEM_ID;
  const [ack, setAck] = useState(null);
  useEffect(() => {
    const unsubscribe = subscribeCommandAck(id, setAck);
    return unsubscribe;
  }, [id]);
  return { ack };
}
