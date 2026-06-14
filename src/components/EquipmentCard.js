import React, { useContext } from 'react';
import { AppContext } from '../App';

export default function EquipmentCard({ equipKey, icon, name, desc, children }) {
  const { equipment, setEquipment, autoMode, addLog, addToast } = useContext(AppContext);
  const equip = equipment[equipKey];

  const toggleEquip = () => {
    if (!autoMode || equipKey === 'mainPump') {
      setEquipment(prev => ({
        ...prev,
        [equipKey]: { ...prev[equipKey], on: !prev[equipKey].on }
      }));
      addLog('system', 'system', `${name} ${!equip.on ? 'ON' : 'OFF'}`, autoMode ? 'Auto mode' : 'Manual override');
      addToast('info', `${name} ${!equip.on ? 'activated' : 'deactivated'}`);
    }
  };

  const statusClass = equip.on ? (equipKey.includes('nutrient') || equipKey.includes('ph') ? 'dosing' : 'running') : 'standby';
  const statusLabel = equip.on ? (equipKey.includes('nutrient') || equipKey.includes('ph') ? 'Dosing' : 'Running') : 'Standby';

  return (
    <div className="equip-card">
      <div className={`equip-ring ${statusClass}`}>
        <span className={equip.on && (equipKey.includes('Fan') || equipKey === 'mainPump') ? 'spin' : ''}>
          {icon}
        </span>
      </div>
      <div className="equip-details">
        <div className="equip-name">{name}</div>
        <div className="equip-desc">{desc}</div>
        <div className="equip-meta">
          <span className={`equip-status ${statusClass}`}>● {statusLabel}</span>
          {children}
        </div>
      </div>
      <div className="equip-controls">
        <label className="toggle-switch" style={{ width: 38, height: 20 }}>
          <input type="checkbox" checked={equip.on} onChange={toggleEquip} />
          <div className="toggle-track" />
          <div className="toggle-thumb" style={{ width: 14, height: 14, top: 3, left: equip.on ? 21 : 3 }} />
        </label>
      </div>
    </div>
  );
}