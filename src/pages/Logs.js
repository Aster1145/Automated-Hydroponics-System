import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { FileText, Droplets, Fan, Leaf, AlertTriangle, Settings, Trash2, Beaker, CloudRain } from 'lucide-react';

const iconMap = {
  pump: <Droplets size={14} />,
  fan: <Fan size={14} />,
  mist: <CloudRain size={14} />,
  ph: <Beaker size={14} />,
  nutrient: <Leaf size={14} />,
  alert: <AlertTriangle size={14} />,
  system: <Settings size={14} />,
  error: <AlertTriangle size={14} />
};

function formatLogTime(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' · ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Logs() {
  const { logs, setLogs } = useContext(AppContext);
  const [filter, setFilter] = useState('all');

  const filters = ['all', 'pump', 'fan', 'mist', 'ph', 'nutrient', 'system'];

  const filtered = filter === 'all' ? logs : logs.filter(l => l.type === filter || l.icon === filter);

  return (
    <div>
      <div className="log-container">
        <div className="log-header">
          <h4><FileText size={16} style={{ color: 'var(--accent)' }} /> Activity Log ({filtered.length} entries)</h4>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <div className="log-filters">
              {filters.map(f => (
                <button
                  key={f}
                  className={`btn btn-outline ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                  style={{ padding: '4px 10px', fontSize: '0.7rem', textTransform: 'capitalize' }}
                >
                  {f}
                </button>
              ))}
            </div>
            <button className="btn btn-danger" onClick={() => setLogs([])} style={{ padding: '4px 10px' }}>
              <Trash2 size={13} /> Clear
            </button>
          </div>
        </div>
        <div className="log-scroll">
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              No log entries
            </div>
          )}
          {filtered.map(log => (
            <div key={log.id} className="log-entry">
              <div className={`log-icon ${log.icon}`}>{iconMap[log.icon] || <Settings size={14} />}</div>
              <div className="log-body">
                <div className="log-message">{log.message}</div>
                {log.detail && <div className="log-detail">{log.detail}</div>}
              </div>
              {log.amount && <div className="log-amount">{log.amount}</div>}
              <div className="log-time">{formatLogTime(log.time)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}