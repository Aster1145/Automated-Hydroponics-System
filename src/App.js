import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Ventilation from './pages/Ventilation';
import Pumps from './pages/Pumps';
import Logs from './pages/Logs';
import CropManager from './pages/CropManager';
import ToastContainer from './components/ToastContainer';
import AuthGuard from './components/AuthGuard';
import { CROPS, generateInitialSensors, generateInitialHistory } from './data/crops';
import { useAuth, useLiveSensors, useLiveEquipment, useLiveLogs, SYSTEM_ID } from './firebase/hooks';
import { sendCommand, writeSystemConfig, pushLog } from './firebase/database';

export const AppContext = React.createContext();

function HydroApp() {
  const { user } = useAuth();
  const { sensors: liveSensors, connected } = useLiveSensors(SYSTEM_ID);
  const { equipment: liveEquipment } = useLiveEquipment(SYSTEM_ID);
  const { logs: liveLogs } = useLiveLogs(SYSTEM_ID);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [autoMode, setAutoMode] = useState(true);
  const [activeCrop, setActiveCropState] = useState('lettuce');
  const [activeStage, setActiveStageState] = useState('growth');
  const [stageProgress, setStageProgress] = useState(65);
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(0);

  const [localSensors, setLocalSensors] = useState(() =>
    generateInitialSensors('lettuce', 'growth')
  );
  const [sensorHistory, setSensorHistory] = useState(() =>
    generateInitialHistory('lettuce', 'growth')
  );

  const sensors = connected && liveSensors ? liveSensors : localSensors;

  const [localEquipment, setLocalEquipment] = useState({
    mainPump:    { on: true,  auto: true, runtime: '14d 6h', totalFlow: '12400L' },
    nutrientA:   { on: false, auto: true, lastDose: Date.now() - 7200000,  totalDoses: 142, avgDose: 5, tankLevel: 72 },
    nutrientB:   { on: false, auto: true, lastDose: Date.now() - 7200000,  totalDoses: 142, avgDose: 3, tankLevel: 68 },
    phUp:        { on: false, auto: true, lastDose: Date.now() - 18000000, totalDoses: 38,  avgDose: 2, tankLevel: 85 },
    phDown:      { on: false, auto: true, lastDose: Date.now() - 28800000, totalDoses: 45,  avgDose: 2, tankLevel: 80 },
    intakeFan:   { on: true,  auto: true, speed: 75, runtime: '12d 4h', cfm: 200 },
    outtakeFan:  { on: true,  auto: true, speed: 60, runtime: '12d 4h', cfm: 250 },
    coolingPump: { on: false, auto: true, activations: 23, triggerTemp: 28 },
    mistSpray:   { on: false, auto: true, lastSpray: Date.now() - 3600000, totalSprays: 67, duration: 30 }
  });

  const equipment = (connected && liveEquipment)
    ? { ...localEquipment, ...liveEquipment }
    : localEquipment;

  const [localLogs, setLocalLogs] = useState([
    { id: 1, type: 'system',   icon: 'system',   message: 'System initialized',      detail: 'All sensors online',              time: new Date(),                        amount: null    },
    { id: 2, type: 'pump',     icon: 'pump',     message: 'Main pump running',        detail: 'Continuous 24/7 operation',       time: new Date(Date.now() - 60000),      amount: '800 L/h'},
    { id: 3, type: 'nutrient', icon: 'nutrient', message: 'Nutrient A dosed',         detail: 'TDS was 680 ppm, target 700',     time: new Date(Date.now() - 7200000),    amount: '5 ml'  },
    { id: 4, type: 'nutrient', icon: 'nutrient', message: 'Nutrient B dosed',         detail: 'TDS was 680 ppm, target 700',     time: new Date(Date.now() - 7200000),    amount: '3 ml'  },
    { id: 5, type: 'fan',      icon: 'fan',      message: 'Intake fan speed adjusted',detail: 'Temperature regulation',          time: new Date(Date.now() - 14400000),   amount: '75%'   },
    { id: 6, type: 'ph',       icon: 'ph',       message: 'pH Down pump activated',   detail: 'pH was 6.8, target 6.0',          time: new Date(Date.now() - 28800000),   amount: '2 ml'  },
    { id: 7, type: 'mist',     icon: 'mist',     message: 'Mist spray activated',     detail: 'Humidity was 52%, target 65%',    time: new Date(Date.now() - 3600000),    amount: '30 sec'}
  ]);

  const logs = connected && liveLogs && liveLogs.length > 0 ? liveLogs : localLogs;

  // ── Toast ───────────────────────────────────────────────────
  const addToast = useCallback((type, message) => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  // ── Log ─────────────────────────────────────────────────────
  const addLog = useCallback(async (type, icon, message, detail, amount = null) => {
    const logEntry = { type, icon, message, detail, amount, time: new Date() };
    if (connected) {
      try { await pushLog(SYSTEM_ID, logEntry); } catch (e) {}
    } else {
      setLocalLogs(prev => [{ id: Date.now() + Math.random(), ...logEntry }, ...prev].slice(0, 200));
    }
  }, [connected]);

  // ── Equipment ───────────────────────────────────────────────
  const setEquipment = useCallback(async (updaterOrValue) => {
    const newEquip = typeof updaterOrValue === 'function'
      ? updaterOrValue(localEquipment)
      : updaterOrValue;
    setLocalEquipment(newEquip);
    if (connected) {
      const changed = Object.keys(newEquip).filter(k =>
        JSON.stringify(newEquip[k]) !== JSON.stringify(localEquipment[k])
      );
      for (const key of changed) {
        try { await sendCommand(SYSTEM_ID, key, newEquip[key]); } catch (e) {}
      }
    }
  }, [connected, localEquipment]);

  // ── Crop switch ─────────────────────────────────────────────
  const setActiveCrop = useCallback(async (cropKey) => {
    setActiveCropState(cropKey);
    setActiveStageState('growth');
    setStageProgress(Math.floor(Math.random() * 70) + 15);
    setLocalSensors(generateInitialSensors(cropKey, 'growth'));
    setSensorHistory(generateInitialHistory(cropKey, 'growth'));
    if (connected) {
      try { await writeSystemConfig(SYSTEM_ID, { activeCrop: cropKey, activeStage: 'growth' }); } catch (e) {}
    }
    addLog('system', 'system', 'Crop: ' + CROPS[cropKey].name, 'Parameters auto-adjusted');
    addToast('success', 'Switched to ' + CROPS[cropKey].emoji + ' ' + CROPS[cropKey].name);
  }, [connected, addLog, addToast]);

  // ── Stage switch ─────────────────────────────────────────────
  const setActiveStage = useCallback(async (stageKey) => {
    setActiveStageState(stageKey);
    setStageProgress(Math.floor(Math.random() * 70) + 15);
    setLocalSensors(generateInitialSensors(activeCrop, stageKey));
    setSensorHistory(generateInitialHistory(activeCrop, stageKey));
    if (connected) {
      try { await writeSystemConfig(SYSTEM_ID, { activeStage: stageKey }); } catch (e) {}
    }
    addLog('system', 'system', 'Stage: ' + CROPS[activeCrop].stages[stageKey].name, 'Adjusted');
    addToast('success', 'Stage: ' + CROPS[activeCrop].stages[stageKey].name);
  }, [activeCrop, connected, addLog, addToast]);

  // ── Auto/Manual mode ─────────────────────────────────────────
  const handleSetAutoMode = useCallback(async (mode) => {
    setAutoMode(mode);
    if (connected) {
      try { await writeSystemConfig(SYSTEM_ID, { autoMode: mode }); } catch (e) {}
    }
    addLog('system', 'system', 'Mode: ' + (mode ? 'AUTO' : 'MANUAL'), '');
    addToast(mode ? 'success' : 'warning', (mode ? 'AUTO' : 'MANUAL') + ' mode activated');
  }, [connected, addLog, addToast]);

  // ── Simulation loop ──────────────────────────────────────────
  useEffect(() => {
    if (connected) return;
    const interval = setInterval(() => {
      const crop = CROPS[activeCrop];
      const stage = crop.stages[activeStage];

      setLocalSensors(prev => {
        const next = { ...prev };
        next.ph        += (Math.random() - 0.5) * 0.12;
        next.tds       += (Math.random() - 0.5) * 25;
        next.waterTemp += (Math.random() - 0.5) * 0.25;
        next.humidity  += (Math.random() - 0.5) * 1.8;
        next.airTemp   += (Math.random() - 0.5) * 0.25;

        if (autoMode) {
          if (next.tds < stage.tds.min)       next.tds  += 12;
          if (next.ph  < stage.ph.min - 0.1)  next.ph   += 0.04;
          if (next.ph  > stage.ph.max + 0.1)  next.ph   -= 0.04;
          if (next.waterTemp > 28)             next.waterTemp -= 0.15;
          if (next.humidity  < stage.humidity.min - 3) next.humidity += 1;
        }

        next.ph        = Math.round(Math.max(4,  Math.min(9,   next.ph))        * 100) / 100;
        next.tds       = Math.round(Math.max(50, Math.min(2000,next.tds)));
        next.waterTemp = Math.round(Math.max(10, Math.min(40,  next.waterTemp)) * 10)  / 10;
        next.humidity  = Math.round(Math.max(20, Math.min(99,  next.humidity)));
        next.airTemp   = Math.round(Math.max(10, Math.min(45,  next.airTemp))   * 10)  / 10;

        setSensorHistory(h => ({
          ph:        [...h.ph,        next.ph].slice(-24),
          tds:       [...h.tds,       next.tds].slice(-24),
          waterTemp: [...h.waterTemp, next.waterTemp].slice(-24),
          humidity:  [...h.humidity,  next.humidity].slice(-24),
          airTemp:   [...h.airTemp,   next.airTemp].slice(-24)
        }));

        return next;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [activeCrop, activeStage, autoMode, connected]);

  // ── Live sensor history update ───────────────────────────────
  useEffect(() => {
    if (!liveSensors) return;
    setSensorHistory(prev => ({
      ph:        [...prev.ph,        liveSensors.ph].slice(-24),
      tds:       [...prev.tds,       liveSensors.tds].slice(-24),
      waterTemp: [...prev.waterTemp, liveSensors.waterTemp].slice(-24),
      humidity:  [...prev.humidity,  liveSensors.humidity].slice(-24),
      airTemp:   [...prev.airTemp,   liveSensors.airTemp].slice(-24)
    }));
  }, [liveSensors]);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':   return <Dashboard />;
      case 'ventilation': return <Ventilation />;
      case 'pumps':       return <Pumps />;
      case 'logs':        return <Logs />;
      case 'crops':       return <CropManager />;
      default:            return <Dashboard />;
    }
  };

  const contextValue = {
    user,
    sidebarCollapsed, setSidebarCollapsed,
    mobileSidebar,    setMobileSidebar,
    activePage,       setActivePage,
    autoMode,         setAutoMode: handleSetAutoMode,
    activeCrop,       setActiveCrop,
    activeStage,      setActiveStage,
    stageProgress,
    sensors,          setLocalSensors,
    sensorHistory,
    equipment,        setEquipment,
    logs,             setLogs: setLocalLogs,
    addLog,
    toasts,           addToast,
    connected
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="app-layout">
        <Sidebar />
        <main
          className="main-content"
          style={{ marginLeft: sidebarCollapsed ? 72 : 260 }}
        >
          <Topbar />

          {!connected && (
            <div style={{
              background: 'var(--orange-bg)',
              borderBottom: '1px solid var(--orange-border)',
              padding: '8px 24px',
              fontSize: '0.78rem',
              color: 'var(--orange)',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              ⚠️ Hardware offline — showing simulated data
            </div>
          )}

          {connected && (
            <div style={{
              background: 'var(--green-bg)',
              borderBottom: '1px solid var(--green-border)',
              padding: '8px 24px',
              fontSize: '0.78rem',
              color: 'var(--green)',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              ✅ Live hardware connected — real sensor data
            </div>
          )}

          <div className="page-content">
            {renderPage()}
          </div>
        </main>
        <ToastContainer />
      </div>
    </AppContext.Provider>
  );
}

export default function App() {
  return (
    <AuthGuard>
      <HydroApp />
    </AuthGuard>
  );
}