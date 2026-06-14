import React, { useContext } from 'react';
import { AppContext } from '../App';
import { CROPS, getSensorStatus } from '../data/crops';
import { Fan, Wind, Thermometer, CloudRain, Snowflake, ArrowRight } from 'lucide-react';

export default function Ventilation() {
  const { activeCrop, activeStage, sensors, equipment, setEquipment, autoMode, addLog, addToast } = useContext(AppContext);
  const stage = CROPS[activeCrop].stages[activeStage];

  const updateSpeed = (key, speed) => {
    setEquipment(prev => ({ ...prev, [key]: { ...prev[key], speed } }));
  };

  const toggleEquip = (key) => {
    setEquipment(prev => ({ ...prev, [key]: { ...prev[key], on: !prev[key].on } }));
    addLog('fan', 'fan', `${key} ${!equipment[key].on ? 'ON' : 'OFF'}`, 'Manual override');
    addToast('info', `${key} ${!equipment[key].on ? 'activated' : 'deactivated'}`);
  };

  const airStatus = getSensorStatus(sensors.airTemp, stage.airTemp);
  const humStatus = getSensorStatus(sensors.humidity, stage.humidity);

  return (
    <div>
      {/* Environment Status */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><Thermometer size={18} className="icon" /> Environment Conditions</div>
            <div className="section-subtitle">Current air quality and climate conditions</div>
          </div>
        </div>
        <div className="env-overview">
          <div className="env-card">
            <div className="env-indicator" style={{
              background: airStatus === 'green' ? 'var(--green-bg)' : airStatus === 'orange' ? 'var(--orange-bg)' : 'var(--red-bg)',
              color: airStatus === 'green' ? 'var(--green)' : airStatus === 'orange' ? 'var(--orange)' : 'var(--red)'
            }}>
              <Thermometer size={24} />
            </div>
            <div className="env-value" style={{ color: airStatus === 'green' ? 'var(--green)' : airStatus === 'orange' ? 'var(--orange)' : 'var(--red)' }}>
              {sensors.airTemp.toFixed(1)}°C
            </div>
            <div className="env-label">Air Temperature</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>Target: {stage.airTemp.min}–{stage.airTemp.max}°C</div>
          </div>
          <div className="env-card">
            <div className="env-indicator" style={{
              background: humStatus === 'green' ? 'var(--green-bg)' : humStatus === 'orange' ? 'var(--orange-bg)' : 'var(--red-bg)',
              color: humStatus === 'green' ? 'var(--green)' : humStatus === 'orange' ? 'var(--orange)' : 'var(--red)'
            }}>
              <CloudRain size={24} />
            </div>
            <div className="env-value" style={{ color: humStatus === 'green' ? 'var(--green)' : humStatus === 'orange' ? 'var(--orange)' : 'var(--red)' }}>
              {Math.round(sensors.humidity)}%
            </div>
            <div className="env-label">Humidity</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>Target: {stage.humidity.min}–{stage.humidity.max}%</div>
          </div>
          <div className="env-card">
            <div className="env-indicator" style={{ background: 'var(--cyan-bg)', color: 'var(--cyan)' }}>
              <Wind size={24} />
            </div>
            <div className="env-value" style={{ color: 'var(--cyan)' }}>{equipment.intakeFan.cfm}</div>
            <div className="env-label">Intake CFM</div>
          </div>
          <div className="env-card">
            <div className="env-indicator" style={{ background: 'var(--purple-bg)', color: 'var(--purple)' }}>
              <ArrowRight size={24} />
            </div>
            <div className="env-value" style={{ color: 'var(--purple)' }}>{equipment.outtakeFan.cfm}</div>
            <div className="env-label">Exhaust CFM</div>
          </div>
        </div>
      </div>

      {/* Fan Controls */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><Fan size={18} className="icon" /> Fan Controls</div>
            <div className="section-subtitle">Manage intake and exhaust fan speeds</div>
          </div>
        </div>
        <div className="vent-grid">
          {/* Intake Fan */}
          <div className="vent-card">
            <div className="vent-header">
              <div className="vent-title">
                <div className="vent-icon" style={{ background: 'var(--cyan-bg)', color: 'var(--cyan)' }}>
                  <Fan size={18} className={equipment.intakeFan.on ? 'spin' : ''} />
                </div>
                Intake Fan
              </div>
              <label className="toggle-switch" style={{ width: 38, height: 20 }}>
                <input type="checkbox" checked={equipment.intakeFan.on} onChange={() => toggleEquip('intakeFan')} />
                <div className="toggle-track" />
                <div className="toggle-thumb" style={{ width: 14, height: 14, top: 3, left: equipment.intakeFan.on ? 21 : 3 }} />
              </label>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Speed</span>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{equipment.intakeFan.speed}%</span>
              </div>
              <input
                type="range" className="speed-slider"
                min="0" max="100" value={equipment.intakeFan.speed}
                onChange={e => updateSpeed('intakeFan', parseInt(e.target.value))}
                disabled={autoMode}
                style={{ width: '100%' }}
              />
            </div>
            <div className="vent-stats">
              <div className="vent-stat"><div className="vent-stat-label">Status</div><div className="vent-stat-value" style={{ color: equipment.intakeFan.on ? 'var(--green)' : 'var(--text-muted)' }}>{equipment.intakeFan.on ? 'Running' : 'Off'}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Runtime</div><div className="vent-stat-value">{equipment.intakeFan.runtime}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">CFM</div><div className="vent-stat-value">{equipment.intakeFan.cfm}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Mode</div><div className="vent-stat-value">{autoMode ? 'Auto' : 'Manual'}</div></div>
            </div>
          </div>

          {/* Exhaust Fan */}
          <div className="vent-card">
            <div className="vent-header">
              <div className="vent-title">
                <div className="vent-icon" style={{ background: 'var(--purple-bg)', color: 'var(--purple)' }}>
                  <Fan size={18} className={equipment.outtakeFan.on ? 'spin' : ''} />
                </div>
                Exhaust Fan
              </div>
              <label className="toggle-switch" style={{ width: 38, height: 20 }}>
                <input type="checkbox" checked={equipment.outtakeFan.on} onChange={() => toggleEquip('outtakeFan')} />
                <div className="toggle-track" />
                <div className="toggle-thumb" style={{ width: 14, height: 14, top: 3, left: equipment.outtakeFan.on ? 21 : 3 }} />
              </label>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Speed</span>
                <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{equipment.outtakeFan.speed}%</span>
              </div>
              <input
                type="range" className="speed-slider"
                min="0" max="100" value={equipment.outtakeFan.speed}
                onChange={e => updateSpeed('outtakeFan', parseInt(e.target.value))}
                disabled={autoMode}
                style={{ width: '100%' }}
              />
            </div>
            <div className="vent-stats">
              <div className="vent-stat"><div className="vent-stat-label">Status</div><div className="vent-stat-value" style={{ color: equipment.outtakeFan.on ? 'var(--green)' : 'var(--text-muted)' }}>{equipment.outtakeFan.on ? 'Running' : 'Off'}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Runtime</div><div className="vent-stat-value">{equipment.outtakeFan.runtime}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">CFM</div><div className="vent-stat-value">{equipment.outtakeFan.cfm}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Mode</div><div className="vent-stat-value">{autoMode ? 'Auto' : 'Manual'}</div></div>
            </div>
          </div>

          {/* Cooling Pump */}
          <div className="vent-card">
            <div className="vent-header">
              <div className="vent-title">
                <div className="vent-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}>
                  <Snowflake size={18} />
                </div>
                Cooling Pump
              </div>
              <label className="toggle-switch" style={{ width: 38, height: 20 }}>
                <input type="checkbox" checked={equipment.coolingPump.on} onChange={() => toggleEquip('coolingPump')} />
                <div className="toggle-track" />
                <div className="toggle-thumb" style={{ width: 14, height: 14, top: 3, left: equipment.coolingPump.on ? 21 : 3 }} />
              </label>
            </div>
            <div className="vent-stats">
              <div className="vent-stat"><div className="vent-stat-label">Status</div><div className="vent-stat-value" style={{ color: equipment.coolingPump.on ? 'var(--green)' : 'var(--text-muted)' }}>{equipment.coolingPump.on ? 'Running' : 'Standby'}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Activations</div><div className="vent-stat-value">{equipment.coolingPump.activations}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Trigger</div><div className="vent-stat-value">&gt;{equipment.coolingPump.triggerTemp}°C</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Mode</div><div className="vent-stat-value">{autoMode ? 'Auto' : 'Manual'}</div></div>
            </div>
          </div>

          {/* Mist Spray */}
          <div className="vent-card">
            <div className="vent-header">
              <div className="vent-title">
                <div className="vent-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
                  <CloudRain size={18} />
                </div>
                Mist Spray
              </div>
              <label className="toggle-switch" style={{ width: 38, height: 20 }}>
                <input type="checkbox" checked={equipment.mistSpray.on} onChange={() => toggleEquip('mistSpray')} />
                <div className="toggle-track" />
                <div className="toggle-thumb" style={{ width: 14, height: 14, top: 3, left: equipment.mistSpray.on ? 21 : 3 }} />
              </label>
            </div>
            <div className="vent-stats">
              <div className="vent-stat"><div className="vent-stat-label">Status</div><div className="vent-stat-value" style={{ color: equipment.mistSpray.on ? 'var(--green)' : 'var(--text-muted)' }}>{equipment.mistSpray.on ? 'Spraying' : 'Standby'}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Total Sprays</div><div className="vent-stat-value">{equipment.mistSpray.totalSprays}</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Duration</div><div className="vent-stat-value">{equipment.mistSpray.duration}s</div></div>
              <div className="vent-stat"><div className="vent-stat-label">Mode</div><div className="vent-stat-value">{autoMode ? 'Auto' : 'Manual'}</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}