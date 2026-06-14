import React, { useContext } from 'react';
import { AppContext } from '../App';
import { CROPS } from '../data/crops';
import { RefreshCw, Beaker, ArrowUp, ArrowDown, Droplets } from 'lucide-react';

function formatTimeAgo(ts) {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export default function Pumps() {
  const { activeCrop, activeStage, sensors, equipment, setEquipment, addLog, addToast, autoMode } = useContext(AppContext);
  const stage = CROPS[activeCrop].stages[activeStage];

  const manualDose = (pumpKey, pumpName, effect) => {
    addLog('nutrient', 'nutrient', `Manual ${pumpName} dose`, `User triggered`, effect);
    addToast('info', `Manual dose: ${pumpName}`);
    setEquipment(prev => ({
      ...prev,
      [pumpKey]: { ...prev[pumpKey], on: true, totalDoses: prev[pumpKey].totalDoses + 1, lastDose: Date.now() }
    }));
    setTimeout(() => {
      setEquipment(prev => ({ ...prev, [pumpKey]: { ...prev[pumpKey], on: false } }));
    }, 2000);
  };

  const pumps = [
    {
      key: 'mainPump', name: 'Main Circulation Pump', icon: <RefreshCw size={22} />,
      desc: 'Runs 24/7 — circulates nutrient solution through the system',
      color: '--green',
      stats: [
        { label: 'Runtime', value: equipment.mainPump.runtime },
        { label: 'Total Flow', value: equipment.mainPump.totalFlow },
        { label: 'Flow Rate', value: '800 L/h' },
        { label: 'Power', value: '25W' }
      ]
    },
    {
      key: 'nutrientA', name: 'Nutrient A Pump', icon: <Beaker size={22} />,
      desc: `Auto-doses macro nutrients when TDS drops below ${stage.tds.min} ppm`,
      color: '--blue', canDose: true, doseAmount: `${equipment.nutrientA.avgDose} ml`,
      stats: [
        { label: 'Total Doses', value: equipment.nutrientA.totalDoses },
        { label: 'Avg Dose', value: `${equipment.nutrientA.avgDose} ml` },
        { label: 'Last Dose', value: formatTimeAgo(equipment.nutrientA.lastDose) },
        { label: 'Tank Level', value: `${equipment.nutrientA.tankLevel}%` }
      ]
    },
    {
      key: 'nutrientB', name: 'Nutrient B Pump', icon: <Beaker size={22} />,
      desc: `Auto-doses micro nutrients when TDS drops below ${stage.tds.min} ppm`,
      color: '--cyan', canDose: true, doseAmount: `${equipment.nutrientB.avgDose} ml`,
      stats: [
        { label: 'Total Doses', value: equipment.nutrientB.totalDoses },
        { label: 'Avg Dose', value: `${equipment.nutrientB.avgDose} ml` },
        { label: 'Last Dose', value: formatTimeAgo(equipment.nutrientB.lastDose) },
        { label: 'Tank Level', value: `${equipment.nutrientB.tankLevel}%` }
      ]
    },
    {
      key: 'phUp', name: 'pH Up Pump', icon: <ArrowUp size={22} />,
      desc: `Raises pH when below ${stage.ph.min}`,
      color: '--purple', canDose: true, doseAmount: `${equipment.phUp.avgDose} ml`,
      stats: [
        { label: 'Total Doses', value: equipment.phUp.totalDoses },
        { label: 'Avg Dose', value: `${equipment.phUp.avgDose} ml` },
        { label: 'Last Dose', value: formatTimeAgo(equipment.phUp.lastDose) },
        { label: 'Tank Level', value: `${equipment.phUp.tankLevel}%` }
      ]
    },
    {
      key: 'phDown', name: 'pH Down Pump', icon: <ArrowDown size={22} />,
      desc: `Lowers pH when above ${stage.ph.max}`,
      color: '--orange', canDose: true, doseAmount: `${equipment.phDown.avgDose} ml`,
      stats: [
        { label: 'Total Doses', value: equipment.phDown.totalDoses },
        { label: 'Avg Dose', value: `${equipment.phDown.avgDose} ml` },
        { label: 'Last Dose', value: formatTimeAgo(equipment.phDown.lastDose) },
        { label: 'Tank Level', value: `${equipment.phDown.tankLevel}%` }
      ]
    }
  ];

  return (
    <div>
      {/* Current Readings Bar */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><Droplets size={18} className="icon" /> Current Solution Status</div>
          </div>
        </div>
        <div className="env-overview">
          <div className="env-card">
            <div className="env-indicator" style={{ background: 'var(--purple-bg)', color: 'var(--purple)' }}><Droplets size={22} /></div>
            <div className="env-value" style={{ color: 'var(--purple)' }}>{sensors.ph.toFixed(1)}</div>
            <div className="env-label">pH Level</div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Range: {stage.ph.min}–{stage.ph.max}</div>
          </div>
          <div className="env-card">
            <div className="env-indicator" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}><Droplets size={22} /></div>
            <div className="env-value" style={{ color: 'var(--blue)' }}>{sensors.tds}</div>
            <div className="env-label">TDS (ppm)</div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Range: {stage.tds.min}–{stage.tds.max}</div>
          </div>
          <div className="env-card">
            <div className="env-indicator" style={{ background: 'var(--orange-bg)', color: 'var(--orange)' }}><Droplets size={22} /></div>
            <div className="env-value" style={{ color: 'var(--orange)' }}>{sensors.waterTemp.toFixed(1)}°C</div>
            <div className="env-label">Water Temp</div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Range: {stage.waterTemp.min}–{stage.waterTemp.max}</div>
          </div>
        </div>
      </div>

      {/* Pump Details */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><RefreshCw size={18} className="icon" /> All Pumps</div>
            <div className="section-subtitle">Detailed pump status, dosing history, and manual controls</div>
          </div>
        </div>
        <div className="pumps-detail-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 14 }}>
          {pumps.map(pump => {
            const equip = equipment[pump.key];
            const isRunning = equip.on;
            return (
              <div key={pump.key} className="pump-detail-card" style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: 20
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className={`equip-ring ${isRunning ? 'running' : 'standby'}`} style={{ width: 40, height: 40 }}>
                      <span className={isRunning && pump.key === 'mainPump' ? 'spin' : ''}>{pump.icon}</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{pump.name}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{isRunning ? '● Running' : '○ Standby'}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {pump.canDose && (
                      <button className="btn btn-dose" onClick={() => manualDose(pump.key, pump.name, pump.doseAmount)}>
                        + Dose
                      </button>
                    )}
                    <label className="toggle-switch" style={{ width: 38, height: 20 }}>
                      <input type="checkbox" checked={equip.on} onChange={() => {
                        setEquipment(prev => ({ ...prev, [pump.key]: { ...prev[pump.key], on: !prev[pump.key].on } }));
                      }} />
                      <div className="toggle-track" />
                      <div className="toggle-thumb" style={{ width: 14, height: 14, top: 3, left: equip.on ? 21 : 3 }} />
                    </label>
                  </div>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 12 }}>{pump.desc}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {pump.stats.map((stat, i) => (
                    <div key={i} style={{ background: 'var(--bg-primary)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{stat.label}</div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: 2 }}>{stat.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}