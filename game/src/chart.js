// The star chart: planets, stations, anomalies and hazards placed by seed.
import { makeRng, range, pick } from './random.js';
import { MAP } from './config.js';

const PLANET_NAMES = ['Vesper', 'Ondine', 'Kestrel', 'Marisol', 'Tavren', 'Illyra', 'Solace', 'Bryn', 'Cinder', 'Halcyon', 'Perrin', 'Zola'];
const PLANET_TYPES = [
  { kind: 'ocean', color: '#3f8cff', blurb: 'Endless blue seas under twin moons.' },
  { kind: 'desert', color: '#e0a458', blurb: 'Dune seas and buried signal towers.' },
  { kind: 'jungle', color: '#4fd17a', blurb: 'Canopy cities lit by firefly drones.' },
  { kind: 'ice', color: '#bfe9ff', blurb: 'Frozen oceans cracking with slow thunder.' },
  { kind: 'volcanic', color: '#ff7a59', blurb: 'Lava rivers braid a basalt shore.' },
  { kind: 'crystal', color: '#c792ff', blurb: 'Crystal forests that hum at dusk.' },
];
const FINDS = [
  'Ancient star charts carved in obsidian',
  'A beacon still repeating a lullaby',
  'Ruins of a sky-dock, sails intact',
  'A garden dome kept by patient robots',
  'Signal echoes from the first survey fleet',
  'A library of glass seed vaults',
  'Tidal machinery older than the colony',
  'A comet shrine tended by drifters',
];

export function buildChart(seed = 20261204) {
  const rng = makeRng(seed);
  const bodies = [];
  const names = [...PLANET_NAMES];
  for (let i = 0; i < 9; i++) {
    const type = PLANET_TYPES[i % PLANET_TYPES.length];
    bodies.push({
      id: 'planet-' + i,
      kind: 'planet',
      name: names.splice(Math.floor(rng() * names.length), 1)[0] || 'World ' + i,
      type: type.kind,
      color: type.color,
      blurb: type.blurb,
      x: range(rng, 200, MAP.width - 200),
      y: range(rng, 180, MAP.height - 180),
      radius: range(rng, 34, 62),
      surveyed: false,
      find: pick(rng, FINDS),
      rings: rng() > 0.6,
    });
  }
  for (let i = 0; i < 3; i++) {
    bodies.push({
      id: 'station-' + i, kind: 'station', name: 'Waystation ' + ['Alder', 'Beacon', 'Cinder'][i],
      type: 'station', color: '#ffd166',
      blurb: 'Fuel, repairs and news from the lane.',
      x: range(rng, 240, MAP.width - 240), y: range(rng, 220, MAP.height - 220),
      radius: 22, surveyed: true, find: '', rings: false,
    });
  }
  for (let i = 0; i < 4; i++) {
    bodies.push({
      id: 'anomaly-' + i, kind: 'anomaly', name: 'Anomaly ' + ['K-9', 'Vex', 'Omen', 'Lyre'][i],
      type: 'anomaly', color: '#ff5da2',
      blurb: 'Sensors disagree about what this is.',
      x: range(rng, 200, MAP.width - 200), y: range(rng, 180, MAP.height - 180),
      radius: 18, surveyed: false, find: pick(rng, FINDS), rings: false,
    });
  }
  const hazards = [];
  for (let i = 0; i < 26; i++) {
    hazards.push({ x: range(rng, 120, MAP.width - 120), y: range(rng, 120, MAP.height - 120), r: range(rng, 14, 34), spin: range(rng, -1, 1) });
  }
  const stars = [];
  for (let i = 0; i < 340; i++) stars.push({ x: rng() * MAP.width, y: rng() * MAP.height, s: rng() * 1.8 + 0.4, tw: rng() * Math.PI * 2 });
  return { bodies, hazards, stars, home: { x: 300, y: MAP.height - 260 } };
}
