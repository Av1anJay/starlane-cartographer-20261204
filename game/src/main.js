// Starlane Cartographer: voyage rules, phases and the fixed-step loop.
import { VIEW, STEP, MAP, SHIP, ECONOMY } from './config.js';
import { buildChart } from './chart.js';
import { Ship } from './ship.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { drawWorld, drawHud, drawTitle, drawEnd } from './render.js';
import { stageShot } from './shots.js';

export function createGame() {
  const chart = buildChart();
  const ship = new Ship(chart.home.x, chart.home.y);
  const game = {
    chart, ship,
    phase: 'title',
    revealed: new Set(),
    log: ['SSV Wayfarer undocked from Home Port.', 'Chart the lane: 9 worlds, 4 anomalies.'],
    charted: 0,
    totalChartable: chart.bodies.filter((b) => b.kind !== 'station').length,
    day: 1,
    elapsed: 0,
    prompt: '',
    endReason: '',
    dockedAt: null,
  };
  game.charted = 0;
  return game;
}

function log(game, line) { game.log.push(line); }

function nearestBody(game, maxDist) {
  let best = null, bestD = maxDist;
  for (const b of game.chart.bodies) {
    const d = Math.hypot(game.ship.x - b.x, game.ship.y - b.y) - b.radius;
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

function revealAround(game, radius) {
  let found = 0;
  for (const b of game.chart.bodies) {
    const d = Math.hypot(game.ship.x - b.x, game.ship.y - b.y);
    if (d <= radius + b.radius && !game.revealed.has(b.id)) {
      game.revealed.add(b.id);
      found++;
      log(game, `Scan contact: ${b.name} (${b.type}).`);
    }
  }
  return found;
}

function survey(game, body, sfx) {
  body.surveyed = true;
  game.charted++;
  const reward = body.kind === 'anomaly' ? ECONOMY.anomalyReward : ECONOMY.surveyReward;
  game.ship.credits += reward;
  log(game, `${body.name} charted. ${body.find}.`);
  log(game, `Survey fee +${reward} credits.`);
  sfx.discover();
  if (game.charted >= game.totalChartable) log(game, 'Chart complete! Return to Home Port.');
}

function dock(game, station, sfx) {
  const ship = game.ship;
  const fuelNeed = Math.floor(SHIP.fuelMax - ship.fuel);
  const hullNeed = Math.floor(SHIP.hullMax - ship.hull);
  let bought = [];
  const fuelBuy = Math.min(fuelNeed, Math.floor(ship.credits / ECONOMY.fuelPrice));
  if (fuelBuy > 0) { ship.fuel += fuelBuy; ship.credits -= fuelBuy * ECONOMY.fuelPrice; bought.push(`fuel +${fuelBuy}`); }
  const hullBuy = Math.min(hullNeed, Math.floor(ship.credits / ECONOMY.repairPrice));
  if (hullBuy > 0) { ship.hull += hullBuy; ship.credits -= hullBuy * ECONOMY.repairPrice; bought.push(`hull +${hullBuy}`); }
  log(game, bought.length ? `Docked at ${station.name}: ${bought.join(', ')}.` : `Docked at ${station.name}: no credits to spend.`);
  sfx.dock();
}

function update(game, dt, input, sfx) {
  if (game.phase !== 'voyage') return;
  game.elapsed += dt;
  game.day = 1 + Math.floor(game.elapsed / 45);
  const ship = game.ship;
  const wasThrusting = ship.thrusting;
  ship.update(dt, input);
  if (ship.thrusting && !wasThrusting) sfx.thrust();
  ship.x = Math.max(24, Math.min(MAP.width - 24, ship.x));
  ship.y = Math.max(24, Math.min(MAP.height - 24, ship.y));

  if (input.wasPressed(' ')) {
    if (ship.scan()) {
      sfx.scan();
      const found = revealAround(game, SHIP.scanRange);
      if (found === 0) log(game, 'Scan complete: no new contacts.');
    } else {
      log(game, 'Not enough fuel to scan.');
    }
  }
  revealAround(game, 130);

  for (const h of game.chart.hazards) {
    const d = Math.hypot(ship.x - h.x, ship.y - h.y);
    if (d < h.r + 12 && ship.speed > 60) {
      ship.damage(6);
      ship.vx *= -0.35; ship.vy *= -0.35;
      log(game, 'Asteroid strike! Hull damaged.');
      sfx.hurt();
    }
  }

  const near = nearestBody(game, SHIP.orbitRange + 30);
  game.prompt = '';
  if (near) {
    if (near.kind === 'station') {
      game.prompt = `E — Dock at ${near.name} (fuel ${ECONOMY.fuelPrice}c, repair ${ECONOMY.repairPrice}c)`;
      if (input.wasPressed('e')) dock(game, near, sfx);
    } else if (!near.surveyed) {
      game.prompt = game.revealed.has(near.id)
        ? `E — Survey ${near.name}`
        : 'SPACE — Scan to identify this body';
      if (input.wasPressed('e') && game.revealed.has(near.id)) survey(game, near, sfx);
    } else {
      game.prompt = `${near.name}: ${near.blurb}`;
    }
  }

  const homeD = Math.hypot(ship.x - game.chart.home.x, ship.y - game.chart.home.y);
  if (game.charted >= game.totalChartable && homeD < 40) {
    game.phase = 'won';
    sfx.win();
  } else if (ship.destroyed) {
    game.phase = 'lost';
    game.endReason = 'The Wayfarer broke apart in the asteroid lane.';
    sfx.lose();
  } else if (ship.stranded) {
    game.phase = 'lost';
    game.endReason = 'Out of fuel, drifting between the stars.';
    sfx.lose();
  }
}

export function boot(canvas) {
  const ctx = canvas.getContext('2d');
  const input = new Input();
  input.attach(window, canvas);
  const sfx = new Sfx();
  let game = createGame();
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) stageShot(game, shot, sfx);
  let last = performance.now();
  let acc = 0;
  let time = 0;
  function frame(now) {
    const dtReal = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dtReal;
    time += dtReal;
    if ((game.phase === 'title' || game.phase === 'won' || game.phase === 'lost') &&
        (input.wasPressed('enter') || input.mouse.clicked)) {
      if (game.phase !== 'title') game = createGame();
      game.phase = 'voyage';
      sfx.ensure();
    }
    while (acc >= STEP) {
      update(game, STEP, input, sfx);
      input.endFrame();
      acc -= STEP;
    }
    drawWorld(ctx, game, time);
    drawHud(ctx, game);
    if (game.phase === 'title') drawTitle(ctx, time);
    if (game.phase === 'won') drawEnd(ctx, game, true);
    if (game.phase === 'lost') drawEnd(ctx, game, false);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { get game() { return game; }, input, sfx };
}

if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  if (canvas) boot(canvas);
}
