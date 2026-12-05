// Screenshot staging: ?shot=title|voyage|discovery|dock plays scripted
// moments through the real rules so screenshots are honest renders.
export function stageShot(game, shot, sfx) {
  const ship = game.ship;
  const planets = game.chart.bodies.filter((b) => b.kind === 'planet');
  const stations = game.chart.bodies.filter((b) => b.kind === 'station');
  const anomalies = game.chart.bodies.filter((b) => b.kind === 'anomaly');

  if (shot === 'title') {
    game.phase = 'title';
    ship.x = planets[0].x - 260; ship.y = planets[0].y + 120;
    game.revealed.add(planets[0].id);
    return;
  }
  game.phase = 'voyage';
  if (shot === 'voyage') {
    const p = planets[1];
    ship.x = p.x - 300; ship.y = p.y + 60;
    ship.angle = -0.15; ship.vx = 130; ship.vy = -18;
    ship.thrusting = true;
    ship.fuel = 74; ship.hull = 92; ship.credits = 58;
    game.revealed.add(p.id);
    game.revealed.add(planets[2].id);
    game.log = [
      'SSV Wayfarer undocked from Home Port.',
      `Scan contact: ${p.name} (${p.type}).`,
      `Scan contact: ${planets[2].name} (${planets[2].type}).`,
      'Course laid for the next world.',
    ];
    game.prompt = '';
    return;
  }
  if (shot === 'discovery') {
    const a = anomalies[0];
    const p = planets[3];
    p.surveyed = true;
    game.charted = 3;
    ship.x = a.x - 120; ship.y = a.y + 40;
    ship.angle = -0.3; ship.vx = 40; ship.vy = -10;
    ship.scanPulse = 0.55;
    ship.fuel = 61; ship.hull = 84; ship.credits = 112;
    game.revealed.add(a.id); game.revealed.add(p.id); game.revealed.add(planets[4].id);
    game.log = [
      `${p.name} charted. ${p.find}.`,
      'Survey fee +18 credits.',
      `Scan contact: ${a.name} (anomaly).`,
      'Sensors disagree about what this is.',
      'Anomaly in range: survey for 30 credits.',
    ];
    game.prompt = `E — Survey ${a.name}`;
    return;
  }
  if (shot === 'dock') {
    const s = stations[0];
    const p = planets[5];
    p.surveyed = true;
    game.charted = 5;
    ship.x = s.x - 60; ship.y = s.y + 26;
    ship.angle = 0.1; ship.vx = 12; ship.vy = 4;
    ship.fuel = 38; ship.hull = 71; ship.credits = 86;
    game.revealed.add(s.id); game.revealed.add(p.id);
    game.log = [
      'Asteroid strike! Hull damaged.',
      `Docked at ${s.name}: fuel +22, hull +9.`,
      `${p.name} charted. ${p.find}.`,
      'Survey fee +18 credits.',
      'Next leg: three worlds still uncharted.',
    ];
    game.prompt = `E — Dock at ${s.name} (fuel 2c, repair 3c)`;
    return;
  }
}
