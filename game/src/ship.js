// The survey ship: thrust, drift, fuel, hull and scanning.
import { SHIP } from './config.js';

export class Ship {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.angle = -Math.PI / 2;
    this.fuel = SHIP.fuelMax;
    this.hull = SHIP.hullMax;
    this.credits = 40;
    this.thrusting = false;
    this.scanPulse = 0;
    this.hurtFlash = 0;
  }
  get speed() { return Math.hypot(this.vx, this.vy); }
  get stranded() { return this.fuel <= 0 && this.speed < 4; }
  get destroyed() { return this.hull <= 0; }
  update(dt, input) {
    const turn = (input.isDown('a', 'arrowleft') ? -1 : 0) + (input.isDown('d', 'arrowright') ? 1 : 0);
    this.angle += turn * SHIP.turnRate * dt;
    this.thrusting = input.isDown('w', 'arrowup') && this.fuel > 0;
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * SHIP.thrust * dt;
      this.vy += Math.sin(this.angle) * SHIP.thrust * dt;
      this.fuel = Math.max(0, this.fuel - SHIP.fuelPerThrust * dt);
    }
    if (input.isDown('s', 'arrowdown')) { this.vx *= 0.96; this.vy *= 0.96; }
    const sp = this.speed;
    if (sp > SHIP.maxSpeed) { this.vx = (this.vx / sp) * SHIP.maxSpeed; this.vy = (this.vy / sp) * SHIP.maxSpeed; }
    this.vx *= SHIP.drag; this.vy *= SHIP.drag;
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.scanPulse = Math.max(0, this.scanPulse - dt * 1.6);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 2.4);
  }
  scan() {
    if (this.fuel < SHIP.scanCost) return false;
    this.fuel -= SHIP.scanCost;
    this.scanPulse = 1;
    return true;
  }
  damage(amount) { this.hull = Math.max(0, this.hull - amount); this.hurtFlash = 1; }
}
