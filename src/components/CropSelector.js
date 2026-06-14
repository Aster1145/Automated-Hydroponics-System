import React, { useContext } from 'react';
import { AppContext } from '../App';
import { CROPS } from '../data/crops';
import { Sprout, Leaf, Flower2, Scissors } from 'lucide-react';

const stageIcons = {
  seeding: <Sprout size={13} />,
  growth: <Leaf size={13} />,
  flowering: <Flower2 size={13} />,
  harvest: <Scissors size={13} />
};

export default function CropSelector() {
  const { activeCrop, setActiveCrop, activeStage, stageProgress } = useContext(AppContext);
  const crop = CROPS[activeCrop];
  const stage = crop.stages[activeStage];
  const day = Math.ceil(stage.duration * stageProgress / 100);

  return (
    <div className="crop-selector">
      <div className="crop-tabs">
        {Object.keys(CROPS).map(key => (
          <button
            key={key}
            className={`crop-tab ${key === activeCrop ? 'active' : ''}`}
            onClick={() => setActiveCrop(key)}
          >
            <span className="emoji">{CROPS[key].emoji}</span>
            {CROPS[key].name}
          </button>
        ))}
      </div>
      <div className="stage-info">
        <div className={`stage-badge ${activeStage}`}>
          {stageIcons[activeStage]}
          {stage.name}
        </div>
        <div className="stage-progress">
          <span>Day {day}/{stage.duration}</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stageProgress}%` }} />
          </div>
          <span>{stageProgress}%</span>
        </div>
      </div>
    </div>
  );
}