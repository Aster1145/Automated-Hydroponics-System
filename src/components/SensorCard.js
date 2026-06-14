import React from 'react';
import { getSensorStatus, getStatusLabel } from '../data/crops';

export default function SensorCard({ icon, name, value, unit, range, trendDir, trendText, colorClass }) {
  const status = getSensorStatus(value, range);
  const label = getStatusLabel(status);
  const totalRange = range.max - range.min;
  const pct = Math.max(0, Math.min(100, ((value - range.min) / totalRange) * 100));
  const displayValue = typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : value;

  return (
    <div className={`sensor-card status-${status}`}>
      <div className="sensor-top">
        <div className={`sensor-icon-wrap ${colorClass}`}>{icon}</div>
        <span className={`status-chip ${status}`}>{label}</span>
      </div>
      <div className="sensor-value-row">
        <span className="sensor-value">{displayValue}</span>
        <span className="sensor-unit">{unit}</span>
      </div>
      <span className="sensor-name">{name}</span>
      <div className="sensor-range">
        <div className="range-track">
          <div className={`range-fill ${status}`} style={{ width: `${pct}%` }} />
          <div className={`range-marker ${status}`} style={{ left: `calc(${pct}% - 7px)` }} />
        </div>
        <div className="range-labels">
          <span>{range.min}</span>
          <span>Target: {range.target}</span>
          <span>{range.max}</span>
        </div>
      </div>
      <div className={`sensor-trend ${trendDir}`}>
        {trendDir === 'up' && '↑'}
        {trendDir === 'down' && '↓'}
        {trendDir === 'stable' && '→'}
        <span>{trendText}</span>
      </div>
    </div>
  );
}