import React, { useContext } from 'react';
import { AppContext } from '../App';
import { CROPS } from '../data/crops';
import { Sprout, Leaf, Flower2, Scissors, Check, Play } from 'lucide-react';

const stageIcons = {
  seeding: <Sprout size={12} />,
  growth: <Leaf size={12} />,
  flowering: <Flower2 size={12} />,
  harvest: <Scissors size={12} />
};

export default function CropManager() {
  const { activeCrop, setActiveCrop, activeStage, setActiveStage, stageProgress } = useContext(AppContext);

  return (
    <div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
        gap: 16
      }}>
        {Object.keys(CROPS).map(key => {
          const crop = CROPS[key];
          const stageKeys = Object.keys(crop.stages);
          const isActive = key === activeCrop;
          const currentStageIdx = isActive ? stageKeys.indexOf(activeStage) : -1;

          return (
            <div key={key} style={{
              background: 'var(--bg-card)',
              border: `1px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              transition: 'var(--transition)',
              boxShadow: isActive ? '0 0 20px rgba(16,185,129,0.1)' : 'none'
            }}>
              {/* Header */}
              <div style={{
                padding: '18px 20px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: 14
              }}>
                <span style={{ fontSize: '2.2rem' }}>{crop.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{crop.name}</div>
                  <div style={{ fontSize: '0.72rem', color: isActive ? 'var(--accent)' : 'var(--text-muted)' }}>
                    {isActive ? '✅ Active Crop' : 'Available'}
                  </div>
                </div>
                {!isActive && (
                  <button className="btn btn-primary" onClick={() => setActiveCrop(key)}>
                    <Play size={14} /> Activate
                  </button>
                )}
              </div>

              {/* Stage Timeline */}
              <div style={{ padding: '16px 20px' }}>
                <div style={{
                  fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12
                }}>Growth Stages</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {stageKeys.map((sk, i) => {
                    const completed = isActive && i < currentStageIdx;
                    const current = isActive && i === currentStageIdx;
                    return (
                      <div key={sk} style={{ flex: 1, textAlign: 'center', cursor: isActive ? 'pointer' : 'default' }}
                        onClick={() => isActive && setActiveStage(sk)}>
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          margin: '0 auto 6px',
                          fontSize: '0.65rem', fontWeight: 700,
                          border: `2px solid ${completed ? 'var(--accent)' : current ? 'var(--accent)' : 'var(--border)'}`,
                          background: completed ? 'var(--accent)' : 'var(--bg-primary)',
                          color: completed ? 'white' : current ? 'var(--accent)' : 'var(--text-muted)',
                          boxShadow: current ? '0 0 10px rgba(16,185,129,0.3)' : 'none',
                          animation: current ? 'pulse-dot 2s infinite' : 'none',
                          transition: 'var(--transition)'
                        }}>
                          {completed ? <Check size={13} /> : stageIcons[sk]}
                        </div>
                        <div style={{
                          fontSize: '0.6rem', fontWeight: 600,
                          color: current ? 'var(--accent)' : 'var(--text-muted)'
                        }}>{crop.stages[sk].name}</div>
                      </div>
                    );
                  })}
                </div>

                {isActive && (
                  <div style={{
                    marginTop: 12, background: 'var(--bg-primary)',
                    borderRadius: 'var(--radius-sm)', padding: '8px 12px',
                    display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.72rem'
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>Progress:</span>
                    <div style={{ flex: 1, height: 5, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${stageProgress}%`,
                        background: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
                        borderRadius: 3
                      }} />
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{stageProgress}%</span>
                  </div>
                )}
              </div>

              {/* Parameters */}
              <div style={{ padding: '0 20px 16px' }}>
                {(() => {
                  const s = isActive ? crop.stages[activeStage] : crop.stages.growth;
                  const params = [
                    { label: 'pH Range', value: `${s.ph.min} — ${s.ph.max}` },
                    { label: 'TDS (ppm)', value: `${s.tds.min} — ${s.tds.max}` },
                    { label: 'Water Temp', value: `${s.waterTemp.min} — ${s.waterTemp.max}°C` },
                    { label: 'Humidity', value: `${s.humidity.min} — ${s.humidity.max}%` },
                    { label: 'Air Temp', value: `${s.airTemp.min} — ${s.airTemp.max}°C` },
                    { label: 'Light', value: `${s.light.on}h ON / ${s.light.off}h OFF` }
                  ];
                  return params.map((p, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between',
                      padding: '7px 0', fontSize: '0.8rem',
                      borderBottom: i < params.length - 1 ? '1px solid var(--border-light)' : 'none'
                    }}>
                      <span style={{ color: 'var(--text-muted)' }}>{p.label}</span>
                      <span style={{ fontWeight: 700 }}>{p.value}</span>
                    </div>
                  ));
                })()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}