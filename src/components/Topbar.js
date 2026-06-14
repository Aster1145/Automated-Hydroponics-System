import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../App';
import { Bell, Menu } from 'lucide-react';

const pageTitles = {
  dashboard: { title: 'Dashboard', subtitle: 'Real-time monitoring & visualization' },
  ventilation: { title: 'Ventilation', subtitle: 'Fan & airflow management' },
  pumps: { title: 'Pumps & Dosing', subtitle: 'Pump control & nutrient management' },
  logs: { title: 'Activity Logs', subtitle: 'Complete system event history' },
  crops: { title: 'Crop Manager', subtitle: 'Crop profiles & growth stages' }
};

export default function Topbar() {
  const { activePage, autoMode, setAutoMode, setMobileSidebar, addToast, addLog } = useContext(AppContext);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleModeToggle = () => {
    const newMode = !autoMode;
    setAutoMode(newMode);
    addLog('system', 'system', `Mode switched to ${newMode ? 'AUTO' : 'MANUAL'}`, newMode ? 'All automated controls enabled' : 'Manual control active');
    addToast(newMode ? 'success' : 'warning', `Switched to ${newMode ? 'AUTO' : 'MANUAL'} mode`);
  };

  const { title, subtitle } = pageTitles[activePage] || pageTitles.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu-btn" onClick={() => setMobileSidebar(true)}>
          <Menu size={22} />
        </button>
        <div className="page-header">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="topbar-right">
        <div className="mode-toggle-container">
          <span className={`mode-label ${autoMode ? 'auto' : 'manual'}`}>
            {autoMode ? 'AUTO' : 'MANUAL'}
          </span>
          <label className="toggle-switch">
            <input type="checkbox" checked={autoMode} onChange={handleModeToggle} />
            <div className="toggle-track" />
            <div className="toggle-thumb" />
          </label>
          <span className="mode-sublabel">{autoMode ? 'Automated' : 'Manual'}</span>
        </div>
        <span className="datetime">
          {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
        <button className="notif-btn">
          <Bell size={18} />
          <span className="notif-dot" />
        </button>
      </div>
    </header>
  );
}