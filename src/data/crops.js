export const CROPS = {
  lettuce: {
    name: 'Lettuce', emoji: '🥬',
    stages: {
      seeding: {
        name: 'Seeding', duration: 7,
        ph: { min: 5.5, max: 6.0, target: 5.8 },
        tds: { min: 200, max: 400, target: 300 },
        waterTemp: { min: 18, max: 24, target: 21 },
        humidity: { min: 65, max: 80, target: 70 },
        airTemp: { min: 18, max: 24, target: 21 },
        light: { on: 16, off: 8 }
      },
      growth: {
        name: 'Growth', duration: 21,
        ph: { min: 5.5, max: 6.5, target: 6.0 },
        tds: { min: 560, max: 840, target: 700 },
        waterTemp: { min: 18, max: 24, target: 22 },
        humidity: { min: 60, max: 75, target: 65 },
        airTemp: { min: 18, max: 25, target: 22 },
        light: { on: 18, off: 6 }
      },
      flowering: {
        name: 'Maturity', duration: 14,
        ph: { min: 5.5, max: 6.5, target: 6.0 },
        tds: { min: 700, max: 1120, target: 900 },
        waterTemp: { min: 18, max: 24, target: 22 },
        humidity: { min: 55, max: 70, target: 60 },
        airTemp: { min: 18, max: 24, target: 22 },
        light: { on: 14, off: 10 }
      },
      harvest: {
        name: 'Harvest', duration: 7,
        ph: { min: 5.5, max: 6.5, target: 6.0 },
        tds: { min: 500, max: 700, target: 600 },
        waterTemp: { min: 18, max: 22, target: 20 },
        humidity: { min: 55, max: 65, target: 60 },
        airTemp: { min: 18, max: 22, target: 20 },
        light: { on: 12, off: 12 }
      }
    }
  },
  tomato: {
    name: 'Tomato', emoji: '🍅',
    stages: {
      seeding: {
        name: 'Seedling', duration: 14,
        ph: { min: 5.5, max: 6.0, target: 5.8 },
        tds: { min: 200, max: 500, target: 350 },
        waterTemp: { min: 20, max: 26, target: 24 },
        humidity: { min: 65, max: 80, target: 75 },
        airTemp: { min: 22, max: 28, target: 25 },
        light: { on: 16, off: 8 }
      },
      growth: {
        name: 'Vegetative', duration: 28,
        ph: { min: 5.8, max: 6.3, target: 6.0 },
        tds: { min: 800, max: 1200, target: 1000 },
        waterTemp: { min: 20, max: 26, target: 24 },
        humidity: { min: 60, max: 75, target: 65 },
        airTemp: { min: 22, max: 28, target: 25 },
        light: { on: 18, off: 6 }
      },
      flowering: {
        name: 'Flowering', duration: 35,
        ph: { min: 5.8, max: 6.5, target: 6.2 },
        tds: { min: 1000, max: 1500, target: 1200 },
        waterTemp: { min: 20, max: 26, target: 24 },
        humidity: { min: 55, max: 70, target: 60 },
        airTemp: { min: 22, max: 28, target: 25 },
        light: { on: 12, off: 12 }
      },
      harvest: {
        name: 'Fruiting', duration: 21,
        ph: { min: 5.8, max: 6.5, target: 6.0 },
        tds: { min: 800, max: 1200, target: 1000 },
        waterTemp: { min: 20, max: 24, target: 22 },
        humidity: { min: 55, max: 65, target: 60 },
        airTemp: { min: 20, max: 26, target: 23 },
        light: { on: 12, off: 12 }
      }
    }
  },
  basil: {
    name: 'Basil', emoji: '🌿',
    stages: {
      seeding: {
        name: 'Seeding', duration: 10,
        ph: { min: 5.5, max: 6.0, target: 5.8 },
        tds: { min: 200, max: 400, target: 300 },
        waterTemp: { min: 20, max: 26, target: 23 },
        humidity: { min: 60, max: 75, target: 65 },
        airTemp: { min: 20, max: 28, target: 24 },
        light: { on: 16, off: 8 }
      },
      growth: {
        name: 'Growth', duration: 21,
        ph: { min: 5.5, max: 6.5, target: 6.0 },
        tds: { min: 700, max: 1100, target: 900 },
        waterTemp: { min: 20, max: 26, target: 24 },
        humidity: { min: 55, max: 70, target: 60 },
        airTemp: { min: 22, max: 28, target: 25 },
        light: { on: 16, off: 8 }
      },
      flowering: {
        name: 'Pre-Harvest', duration: 14,
        ph: { min: 5.5, max: 6.5, target: 6.0 },
        tds: { min: 800, max: 1200, target: 1000 },
        waterTemp: { min: 20, max: 26, target: 24 },
        humidity: { min: 50, max: 65, target: 58 },
        airTemp: { min: 22, max: 28, target: 25 },
        light: { on: 14, off: 10 }
      },
      harvest: {
        name: 'Harvest', duration: 7,
        ph: { min: 5.5, max: 6.5, target: 6.0 },
        tds: { min: 600, max: 900, target: 750 },
        waterTemp: { min: 20, max: 24, target: 22 },
        humidity: { min: 50, max: 60, target: 55 },
        airTemp: { min: 20, max: 26, target: 23 },
        light: { on: 14, off: 10 }
      }
    }
  },
  strawberry: {
    name: 'Strawberry', emoji: '🍓',
    stages: {
      seeding: {
        name: 'Runner', duration: 14,
        ph: { min: 5.5, max: 6.0, target: 5.8 },
        tds: { min: 300, max: 500, target: 400 },
        waterTemp: { min: 18, max: 24, target: 21 },
        humidity: { min: 65, max: 80, target: 70 },
        airTemp: { min: 18, max: 24, target: 21 },
        light: { on: 14, off: 10 }
      },
      growth: {
        name: 'Vegetative', duration: 28,
        ph: { min: 5.5, max: 6.2, target: 5.8 },
        tds: { min: 800, max: 1200, target: 1000 },
        waterTemp: { min: 18, max: 24, target: 22 },
        humidity: { min: 60, max: 75, target: 65 },
        airTemp: { min: 20, max: 26, target: 23 },
        light: { on: 16, off: 8 }
      },
      flowering: {
        name: 'Flowering', duration: 28,
        ph: { min: 5.5, max: 6.2, target: 5.8 },
        tds: { min: 1000, max: 1400, target: 1200 },
        waterTemp: { min: 18, max: 22, target: 20 },
        humidity: { min: 55, max: 70, target: 60 },
        airTemp: { min: 18, max: 24, target: 21 },
        light: { on: 12, off: 12 }
      },
      harvest: {
        name: 'Fruiting', duration: 21,
        ph: { min: 5.5, max: 6.2, target: 5.8 },
        tds: { min: 800, max: 1100, target: 950 },
        waterTemp: { min: 18, max: 22, target: 20 },
        humidity: { min: 55, max: 65, target: 60 },
        airTemp: { min: 18, max: 22, target: 20 },
        light: { on: 12, off: 12 }
      }
    }
  },
  pepper: {
    name: 'Hot Pepper', emoji: '🌶️',
    stages: {
      seeding: {
        name: 'Seedling', duration: 14,
        ph: { min: 5.5, max: 6.0, target: 5.8 },
        tds: { min: 300, max: 500, target: 400 },
        waterTemp: { min: 22, max: 28, target: 25 },
        humidity: { min: 65, max: 80, target: 70 },
        airTemp: { min: 24, max: 30, target: 27 },
        light: { on: 16, off: 8 }
      },
      growth: {
        name: 'Vegetative', duration: 35,
        ph: { min: 5.8, max: 6.3, target: 6.0 },
        tds: { min: 900, max: 1400, target: 1100 },
        waterTemp: { min: 22, max: 28, target: 25 },
        humidity: { min: 55, max: 70, target: 60 },
        airTemp: { min: 24, max: 30, target: 27 },
        light: { on: 18, off: 6 }
      },
      flowering: {
        name: 'Flowering', duration: 42,
        ph: { min: 5.8, max: 6.5, target: 6.2 },
        tds: { min: 1200, max: 1800, target: 1500 },
        waterTemp: { min: 22, max: 28, target: 25 },
        humidity: { min: 50, max: 65, target: 55 },
        airTemp: { min: 24, max: 30, target: 27 },
        light: { on: 12, off: 12 }
      },
      harvest: {
        name: 'Fruiting', duration: 28,
        ph: { min: 5.8, max: 6.5, target: 6.0 },
        tds: { min: 1000, max: 1500, target: 1200 },
        waterTemp: { min: 22, max: 26, target: 24 },
        humidity: { min: 50, max: 60, target: 55 },
        airTemp: { min: 22, max: 28, target: 25 },
        light: { on: 12, off: 12 }
      }
    }
  }
};

export function generateInitialSensors(cropKey, stageKey) {
  const stage = CROPS[cropKey].stages[stageKey];
  return {
    ph: stage.ph.target + (Math.random() - 0.5) * 0.3,
    tds: stage.tds.target + (Math.random() - 0.5) * 60,
    waterTemp: stage.waterTemp.target + (Math.random() - 0.5) * 1.5,
    humidity: stage.humidity.target + (Math.random() - 0.5) * 4,
    airTemp: stage.airTemp.target + (Math.random() - 0.5) * 1.5
  };
}

export function generateInitialHistory(cropKey, stageKey) {
  const stage = CROPS[cropKey].stages[stageKey];
  const h = { ph: [], tds: [], waterTemp: [], humidity: [], airTemp: [] };
  for (let i = 0; i < 24; i++) {
    h.ph.push(stage.ph.target + (Math.random() - 0.5) * 0.5);
    h.tds.push(stage.tds.target + (Math.random() - 0.5) * 120);
    h.waterTemp.push(stage.waterTemp.target + (Math.random() - 0.5) * 2);
    h.humidity.push(stage.humidity.target + (Math.random() - 0.5) * 8);
    h.airTemp.push(stage.airTemp.target + (Math.random() - 0.5) * 2);
  }
  return h;
}

export function getSensorStatus(value, range) {
  if (value < range.min || value > range.max) {
    const deviation = Math.max(Math.abs(value - range.min), Math.abs(value - range.max));
    const totalRange = range.max - range.min;
    if (deviation > totalRange * 0.5) return 'red';
    return 'orange';
  }
  const margin = (range.max - range.min) * 0.15;
  if (value < range.min + margin || value > range.max - margin) return 'orange';
  return 'green';
}

export function getStatusLabel(status) {
  if (status === 'green') return 'OPTIMAL';
  if (status === 'orange') return 'WARNING';
  return 'CRITICAL';
}