// Starlane Cartographer: shared constants for the voyage.
export const VIEW = { width: 960, height: 540 };
export const STEP = 1 / 60;
export const MAP = { width: 2400, height: 1600 };
export const SHIP = {
  thrust: 260,
  turnRate: 3.2,
  maxSpeed: 320,
  drag: 0.995,
  fuelMax: 100,
  fuelPerThrust: 2.6,
  hullMax: 100,
  scanRange: 210,
  scanCost: 3,
  orbitRange: 46,
};
export const ECONOMY = {
  fuelPrice: 2,
  repairPrice: 3,
  surveyReward: 18,
  anomalyReward: 30,
};
export const COLORS = {
  space: '#04060f',
  panel: 'rgba(8,16,34,0.88)',
  panelEdge: '#2a4a7f',
  ink: '#d7e6ff',
  dim: '#7f97bd',
  accent: '#57d7ff',
  gold: '#ffc857',
  danger: '#ff6b6b',
  good: '#6bf2a3',
};
