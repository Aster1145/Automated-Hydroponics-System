import React, { useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { CROPS, getSensorStatus } from '../data/crops';
import CropSelector from '../components/CropSelector';
import SensorCard from '../components/SensorCard';
import EquipmentCard from '../components/EquipmentCard';
import { Droplets, Thermometer, CloudRain, Wind, Sun, RefreshCw, Beaker, ArrowUp, ArrowDown, Fan, Snowflake, Activity, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

export default function Dashboard() {
  const { activeCrop, activeStage, sensors, sensorHistory, equipment } = useContext(AppContext);
  const crop = CROPS[activeCrop];
  const stage = crop.stages[activeStage];

  const timeLabels = useMemo(() => {
    const labels = [];
    const now = new Date();
    for (let i = 23; i >= 0; i--) {
      const d = new Date(now - i * 3600000);
      labels.push(d.getHours().toString().padStart(2, '0') + ':00');
    }
    return labels;
  }, []);

  const chartData = useMemo(() => {
    return timeLabels.map((label, i) => ({
      time: label,
      ph: sensorHistory.ph[i]?.toFixed(2) || 0,
      tds: Math.round(sensorHistory.tds[i] || 0),
      waterTemp: sensorHistory.waterTemp[i]?.toFixed(1) || 0,
      airTemp: sensorHistory.airTemp[i]?.toFixed(1) || 0,
      humidity: Math.round(sensorHistory.humidity[i] || 0)
    }));
  }, [sensorHistory, timeLabels]);

  const phTrend = sensorHistory.ph.length > 1 ? sensorHistory.ph[sensorHistory.ph.length - 1] - sensorHistory.ph[sensorHistory.ph.length - 2] : 0;
  const tdsTrend = sensorHistory.tds.length > 1 ? sensorHistory.tds[sensorHistory.tds.length - 1] - sensorHistory.tds[sensorHistory.tds.length - 2] : 0;

  const envStatus = (val, range) => {
    const s = getSensorStatus(val, range);
    return s === 'green' ? 'var(--green)' : s === 'orange' ? 'var(--orange)' : 'var(--red)';
  };

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload) return null;
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '10px 14px', fontSize: '0.75rem'
      }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
            {p.name}: <strong>{p.value}</strong>
          </div>
        ))}
      </div>
    );
  };

  const lightHour = new Date().getHours();
  const lightOn = lightHour >= 6 && lightHour < (6 + stage.light.on);

  return (
    <div>
      <CropSelector />

      {/* Environment Overview */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><Activity size={18} className="icon" /> Environment Overview</div>
            <div className="section-subtitle">Real-time environmental conditions for optimal growth</div>
          </div>
        </div>
        <div className="env-overview">
          {[
            { label: 'Water Temp', val: sensors.waterTemp, unit: '°C', range: stage.waterTemp, icon: <Thermometer size={22} /> },
            { label: 'Air Temp', val: sensors.airTemp, unit: '°C', range: stage.airTemp, icon: <Wind size={22} /> },
            { label: 'Humidity', val: Math.round(sensors.humidity), unit: '%', range: stage.humidity, icon: <CloudRain size={22} /> },
            { label: 'pH Level', val: sensors.ph.toFixed(1), unit: 'pH', range: stage.ph, icon: <Beaker size={22} /> },
            { label: 'TDS', val: sensors.tds, unit: 'ppm', range: stage.tds, icon: <Droplets size={22} /> },
            { label: 'Light', val: lightOn ? 'ON' : 'OFF', unit: `${stage.light.on}h`, range: { min: 0, max: 1, target: 1 }, icon: <Sun size={22} /> }
          ].map((item, i) => {
            const numVal = typeof item.val === 'string' && item.val !== 'ON' && item.val !== 'OFF' ? parseFloat(item.val) : (item.val === 'ON' ? 1 : item.val === 'OFF' ? 0 : item.val);
            const color = item.label === 'Light' ? (lightOn ? 'var(--green)' : 'var(--orange)') : envStatus(numVal, item.range);
            return (
              <div key={i} className="env-card">
                <div className="env-indicator" style={{ background: color + '20', color }}>
                  {item.icon}
                </div>
                <div className="env-value" style={{ color }}>{item.val}<span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: 3 }}>{item.unit}</span></div>
                <div className="env-label">{item.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sensor Data */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><BarChart3 size={18} className="icon" /> Sensor Data</div>
            <div className="section-subtitle">Detailed readings with status indicators — 🟢 Optimal  🟠 Warning  🔴 Critical</div>
          </div>
        </div>
        <div className="sensor-grid">
          <SensorCard
            icon={<Beaker size={20} />} name="pH Level"
            value={sensors.ph} unit="pH" range={stage.ph}
            trendDir={phTrend > 0.02 ? 'up' : phTrend < -0.02 ? 'down' : 'stable'}
            trendText={phTrend > 0.02 ? `+${phTrend.toFixed(2)} last hr` : phTrend < -0.02 ? `${phTrend.toFixed(2)} last hr` : 'Stable'}
            colorClass="ph"
          />
          <SensorCard
            icon={<Droplets size={20} />} name="TDS / EC"
            value={sensors.tds} unit="ppm" range={stage.tds}
            trendDir={tdsTrend > 5 ? 'up' : tdsTrend < -5 ? 'down' : 'stable'}
            trendText={tdsTrend > 5 ? `+${Math.round(tdsTrend)} last hr` : tdsTrend < -5 ? `${Math.round(tdsTrend)} last hr` : 'Stable'}
            colorClass="tds"
          />
          <SensorCard
            icon={<Thermometer size={20} />} name="Water Temperature"
            value={sensors.waterTemp} unit="°C" range={stage.waterTemp}
            trendDir="stable" trendText="Stable" colorClass="water-temp"
          />
          <SensorCard
            icon={<CloudRain size={20} />} name="Humidity"
            value={Math.round(sensors.humidity)} unit="%" range={stage.humidity}
            trendDir="stable" trendText="Stable" colorClass="humidity"
          />
          <SensorCard
            icon={<Wind size={20} />} name="Air Temperature"
            value={sensors.airTemp} unit="°C" range={stage.airTemp}
            trendDir="stable" trendText="Stable" colorClass="air-temp"
          />
        </div>
      </div>

      {/* Equipment Quick View */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><RefreshCw size={18} className="icon" /> Equipment Status</div>
            <div className="section-subtitle">Quick overview of all pumps, fans and controls</div>
          </div>
        </div>
        <div className="equipment-grid">
          <EquipmentCard equipKey="mainPump" icon={<RefreshCw size={20} />} name="Main Pump" desc="24/7 Continuous">
            <span className="equip-stat">Runtime: {equipment.mainPump.runtime}</span>
          </EquipmentCard>
          <EquipmentCard equipKey="nutrientA" icon={<Beaker size={20} />} name="Nutrient A" desc="Auto-dose when TDS low">
            <span className="equip-stat">Doses: {equipment.nutrientA.totalDoses} · Tank: {equipment.nutrientA.tankLevel}%</span>
          </EquipmentCard>
          <EquipmentCard equipKey="nutrientB" icon={<Beaker size={20} />} name="Nutrient B" desc="Auto-dose when TDS low">
            <span className="equip-stat">Doses: {equipment.nutrientB.totalDoses} · Tank: {equipment.nutrientB.tankLevel}%</span>
          </EquipmentCard>
          <EquipmentCard equipKey="intakeFan" icon={<Fan size={20} />} name="Intake Fan" desc="Fresh air intake">
            <span className="equip-stat">Speed: {equipment.intakeFan.speed}%</span>
          </EquipmentCard>
          <EquipmentCard equipKey="outtakeFan" icon={<Fan size={20} />} name="Exhaust Fan" desc="Heat & humidity exhaust">
            <span className="equip-stat">Speed: {equipment.outtakeFan.speed}%</span>
          </EquipmentCard>
          <EquipmentCard equipKey="coolingPump" icon={<Snowflake size={20} />} name="Cooling Pump" desc="Intake cooling mesh">
            <span className="equip-stat">Trigger: &gt;{equipment.coolingPump.triggerTemp}°C</span>
          </EquipmentCard>
          <EquipmentCard equipKey="phUp" icon={<ArrowUp size={20} />} name="pH Up Pump" desc="Raise pH when low">
            <span className="equip-stat">Doses: {equipment.phUp.totalDoses}</span>
          </EquipmentCard>
          <EquipmentCard equipKey="phDown" icon={<ArrowDown size={20} />} name="pH Down Pump" desc="Lower pH when high">
            <span className="equip-stat">Doses: {equipment.phDown.totalDoses}</span>
          </EquipmentCard>
          <EquipmentCard equipKey="mistSpray" icon={<CloudRain size={20} />} name="Mist Spray" desc="Humidity control">
            <span className="equip-stat">Sprays: {equipment.mistSpray.totalSprays}</span>
          </EquipmentCard>
        </div>
      </div>

      {/* Charts */}
      <div className="section">
        <div className="section-header">
          <div>
            <div className="section-title"><BarChart3 size={18} className="icon" /> Trend Charts (24h)</div>
          </div>
        </div>
        <div className="charts-grid">
          <div className="chart-card">
            <div className="chart-header">
              <span className="chart-title">pH Level</span>
              <div className="chart-legend"><span className="legend-dot" style={{ background: '#8b5cf6' }} /> pH</div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="phGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,58,78,0.3)" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                <Tooltip content={customTooltip} />
                <Area type="monotone" dataKey="ph" stroke="#8b5cf6" fill="url(#phGrad)" strokeWidth={2} name="pH" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <div className="chart-header">
              <span className="chart-title">TDS (ppm)</span>
              <div className="chart-legend"><span className="legend-dot" style={{ background: '#3b82f6' }} /> TDS</div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="tdsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,58,78,0.3)" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip content={customTooltip} />
                <Area type="monotone" dataKey="tds" stroke="#3b82f6" fill="url(#tdsGrad)" strokeWidth={2} name="TDS" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <div className="chart-header">
              <span className="chart-title">Temperature</span>
              <div className="chart-legend">
                <span className="legend-dot" style={{ background: '#f59e0b' }} /> Water
                <span className="legend-dot" style={{ background: '#ef4444', marginLeft: 8 }} /> Air
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,58,78,0.3)" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip content={customTooltip} />
                <Line type="monotone" dataKey="waterTemp" stroke="#f59e0b" strokeWidth={2} dot={false} name="Water" />
                <Line type="monotone" dataKey="airTemp" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 5" name="Air" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <div className="chart-header">
              <span className="chart-title">Humidity (%)</span>
              <div className="chart-legend"><span className="legend-dot" style={{ background: '#06b6d4' }} /> RH</div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,58,78,0.3)" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip content={customTooltip} />
                <Area type="monotone" dataKey="humidity" stroke="#06b6d4" fill="url(#humGrad)" strokeWidth={2} name="Humidity" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}