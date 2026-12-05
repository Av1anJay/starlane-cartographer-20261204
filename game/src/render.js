// Canvas rendering: starfield, planets, ship, HUD, log and panels.
import { VIEW, MAP, SHIP, COLORS } from './config.js';

export function drawWorld(ctx, game, time) {
  const cam = camera(game);
  ctx.fillStyle = COLORS.space;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawNebula(ctx, cam, time);
  drawStars(ctx, game.chart.stars, cam, time);
  drawRouteHints(ctx, game, cam);
  for (const h of game.chart.hazards) drawAsteroid(ctx, h, cam, time);
  for (const b of game.chart.bodies) drawBody(ctx, b, cam, time, game);
  drawHome(ctx, game.chart.home, cam);
  drawShip(ctx, game.ship, cam, time);
  if (game.ship.scanPulse > 0) drawScanRing(ctx, game.ship, cam);
  drawVignette(ctx);
}

function camera(game) {
  return {
    x: clamp(game.ship.x - VIEW.width / 2, 0, Math.max(0, MAP.width - VIEW.width)),
    y: clamp(game.ship.y - VIEW.height / 2, 0, Math.max(0, MAP.height - VIEW.height)),
  };
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function drawNebula(ctx, cam, time) {
  const blobs = [[500, 380, 420, 'rgba(70,40,140,0.20)'], [1500, 900, 520, 'rgba(20,90,140,0.18)'], [2000, 300, 380, 'rgba(140,40,90,0.14)']];
  for (const [x, y, r, c] of blobs) {
    const g = ctx.createRadialGradient(x - cam.x, y - cam.y, 0, x - cam.x, y - cam.y, r);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - cam.x - r, y - cam.y - r, r * 2, r * 2);
  }
}

function drawStars(ctx, stars, cam, time) {
  for (const s of stars) {
    const x = s.x - cam.x, y = s.y - cam.y;
    if (x < -4 || y < -4 || x > VIEW.width + 4 || y > VIEW.height + 4) continue;
    const a = 0.45 + 0.4 * Math.sin(time * 1.7 + s.tw);
    ctx.fillStyle = `rgba(210,230,255,${a.toFixed(2)})`;
    ctx.fillRect(x, y, s.s, s.s);
  }
}

function drawRouteHints(ctx, game, cam) {
  const ship = game.ship;
  const targets = game.chart.bodies.filter((b) => !b.surveyed || b.kind === 'station');
  targets.sort((a, b) => dist(ship, a) - dist(ship, b));
  ctx.save();
  ctx.setLineDash([4, 8]);
  for (const b of targets.slice(0, 3)) {
    ctx.strokeStyle = b.kind === 'station' ? 'rgba(255,209,102,0.35)' : 'rgba(87,215,255,0.30)';
    ctx.beginPath();
    ctx.moveTo(ship.x - cam.x, ship.y - cam.y);
    ctx.lineTo(b.x - cam.x, b.y - cam.y);
    ctx.stroke();
  }
  ctx.restore();
}
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function drawAsteroid(ctx, h, cam, time) {
  const x = h.x - cam.x, y = h.y - cam.y;
  if (x < -60 || y < -60 || x > VIEW.width + 60 || y > VIEW.height + 60) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.15 * h.spin);
  ctx.fillStyle = '#6b7280';
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = h.r * (0.75 + ((i * 37) % 10) / 40);
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.arc(-h.r * 0.25, -h.r * 0.25, h.r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBody(ctx, b, cam, time, game) {
  const x = b.x - cam.x, y = b.y - cam.y;
  if (x < -140 || y < -140 || x > VIEW.width + 140 || y > VIEW.height + 140) return;
  const revealed = game.revealed.has(b.id);
  if (b.kind === 'planet') {
    const g = ctx.createRadialGradient(x - b.radius * 0.35, y - b.radius * 0.35, b.radius * 0.15, x, y, b.radius);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, b.color); g.addColorStop(1, shade(b.color));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, b.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.arc(x + b.radius * 0.35, y + b.radius * 0.15, b.radius * 0.8, 0, Math.PI * 2); ctx.fill();
    if (b.rings) {
      ctx.strokeStyle = 'rgba(220,230,255,0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(x, y, b.radius * 1.7, b.radius * 0.42, -0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1;
    }
  } else if (b.kind === 'station') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * 0.25);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, b.radius, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-b.radius - 12, 0); ctx.lineTo(b.radius + 12, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -b.radius - 12); ctx.lineTo(0, b.radius + 12); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    const pulse = 1 + 0.18 * Math.sin(time * 3);
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * 0.8);
    ctx.fillStyle = 'rgba(255,93,162,0.85)';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * b.radius * pulse, Math.sin(a) * b.radius * pulse);
      const a2 = a + Math.PI / 4;
      ctx.lineTo(Math.cos(a2) * b.radius * 0.4, Math.sin(a2) * b.radius * 0.4);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if (revealed || b.kind === 'station') {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = b.surveyed ? COLORS.good : COLORS.ink;
    ctx.fillText(b.surveyed && b.kind === 'planet' ? b.name + ' ✓' : b.name, x, y - b.radius - 12);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(b.type.toUpperCase(), x, y + b.radius + 18);
  } else {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('? UNSCANNED', x, y - b.radius - 12);
  }
}

function drawHome(ctx, home, cam) {
  const x = home.x - cam.x, y = home.y - cam.y;
  ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.accent;
  ctx.fillText('HOME PORT', x, y - 34);
}

function drawShip(ctx, ship, cam, time) {
  const x = ship.x - cam.x, y = ship.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const fl = 16 + 6 * Math.sin(time * 40);
    const g = ctx.createLinearGradient(-14, 0, -14 - fl, 0);
    g.addColorStop(0, '#ffd166'); g.addColorStop(1, 'rgba(255,90,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-14 - fl, 0); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = ship.hurtFlash > 0.3 ? '#ffb3b3' : '#dfe9ff';
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-6, -11); ctx.lineTo(-14, -6); ctx.lineTo(-14, 6); ctx.lineTo(-6, 11);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#57d7ff';
  ctx.beginPath(); ctx.moveTo(-2, -11); ctx.lineTo(-16, -20); ctx.lineTo(-18, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, 11); ctx.lineTo(-16, 20); ctx.lineTo(-18, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#123a6b';
  ctx.beginPath(); ctx.arc(8, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText('SSV Wayfarer', x, y - 26);
}

function drawScanRing(ctx, ship, cam) {
  const p = 1 - ship.scanPulse;
  ctx.strokeStyle = `rgba(87,215,255,${(0.7 * ship.scanPulse).toFixed(2)})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ship.x - cam.x, ship.y - cam.y, SHIP.scanRange * p + 12, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1;
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.45, VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.floor(((n >> 16) & 255) * 0.35), g = Math.floor(((n >> 8) & 255) * 0.35), b = Math.floor((n & 255) * 0.4);
  return `rgb(${r},${g},${b})`;
}

export function drawHud(ctx, game) {
  const ship = game.ship;
  panel(ctx, 12, 12, 300, 118);
  ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.accent;
  ctx.fillText('STARLANE CARTOGRAPHER', 24, 36);
  ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = COLORS.ink;
  ctx.fillText(`Credits ${ship.credits}   Charted ${game.charted}/${game.totalChartable}`, 24, 56);
  bar(ctx, 24, 66, 200, 12, ship.fuel / SHIP.fuelMax, ship.fuel < 25 ? COLORS.danger : COLORS.gold, `FUEL ${Math.ceil(ship.fuel)}`);
  bar(ctx, 24, 84, 200, 12, ship.hull / SHIP.hullMax, ship.hull < 30 ? COLORS.danger : COLORS.good, `HULL ${Math.ceil(ship.hull)}`);
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`Speed ${Math.round(ship.speed)}   Day ${game.day}`, 24, 114);

  panel(ctx, VIEW.width - 300, 12, 288, 150);
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = COLORS.gold;
  ctx.fillText('DISCOVERY LOG', VIEW.width - 288, 34);
  ctx.font = '11px system-ui, sans-serif';
  game.log.slice(-6).forEach((line, i) => {
    ctx.fillStyle = i === Math.min(5, game.log.length - 1) ? COLORS.ink : COLORS.dim;
    ctx.fillText(truncate(line, 44), VIEW.width - 288, 54 + i * 17);
  });

  drawMinimap(ctx, game);
  if (game.prompt) {
    panel(ctx, VIEW.width / 2 - 240, VIEW.height - 92, 480, 56);
    ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(game.prompt, VIEW.width / 2, VIEW.height - 58);
    ctx.textAlign = 'left';
  }
  ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = COLORS.dim;
  ctx.fillText('W thrust · A/D turn · S brake · SPACE scan · E survey/dock · M map', 14, VIEW.height - 12);
}

function drawMinimap(ctx, game) {
  const w = 190, h = 128, x0 = VIEW.width - w - 12, y0 = VIEW.height - h - 12;
  panel(ctx, x0, y0, w, h);
  const sx = w / MAP.width, sy = h / MAP.height;
  for (const b of game.chart.bodies) {
    if (!game.revealed.has(b.id) && b.kind !== 'station') continue;
    ctx.fillStyle = b.surveyed ? COLORS.good : b.color;
    ctx.fillRect(x0 + b.x * sx - 2, y0 + b.y * sy - 2, 4, 4);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x0 + game.ship.x * sx, y0 + game.ship.y * sy, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.font = '10px system-ui, sans-serif'; ctx.fillStyle = COLORS.dim;
  ctx.fillText('STAR CHART', x0 + 8, y0 + 14);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
}
function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * clamp(frac, 0, 1), h);
  ctx.font = '10px system-ui, sans-serif'; ctx.fillStyle = '#04101f';
  ctx.fillText(label, x + 6, y + h - 2.5);
}
function truncate(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }

export function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(2,4,12,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillStyle = COLORS.accent;
  ctx.fillText('STARLANE CARTOGRAPHER', VIEW.width / 2, 170);
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = COLORS.ink;
  ctx.fillText('Chart nine worlds and four anomalies. Mind your fuel.', VIEW.width / 2, 212);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = COLORS.dim;
  ctx.fillText('W thrust · A/D turn · S brake · SPACE scan · E survey & dock', VIEW.width / 2, 262);
  ctx.fillText('Survey planets for credits. Refuel and repair at waystations.', VIEW.width / 2, 286);
  ctx.fillText('Return to Home Port with the full chart to win.', VIEW.width / 2, 310);
  if (Math.sin(time * 3) > -0.2) {
    ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillStyle = COLORS.gold;
    ctx.fillText('CLICK OR PRESS ENTER TO LAUNCH', VIEW.width / 2, 372);
  }
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, game, won) {
  ctx.fillStyle = 'rgba(2,4,12,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillStyle = won ? COLORS.good : COLORS.danger;
  ctx.fillText(won ? 'CHART COMPLETE' : 'VOYAGE LOST', VIEW.width / 2, 190);
  ctx.font = '18px system-ui, sans-serif'; ctx.fillStyle = COLORS.ink;
  ctx.fillText(won ? 'The lane is mapped. Every world has a name now.' : game.endReason, VIEW.width / 2, 232);
  ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = COLORS.dim;
  ctx.fillText(`Charted ${game.charted}/${game.totalChartable} · Credits ${game.ship.credits} · Days ${game.day}`, VIEW.width / 2, 272);
  ctx.font = 'bold 18px system-ui, sans-serif'; ctx.fillStyle = COLORS.gold;
  ctx.fillText('CLICK OR PRESS ENTER TO SAIL AGAIN', VIEW.width / 2, 330);
  ctx.textAlign = 'left';
}
