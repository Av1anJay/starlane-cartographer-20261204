// Keyboard and mouse input: held keys plus one-frame pressed edges.
export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, clicked: false };
  }
  attach(target, canvas) {
    target.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (!this.held.has(k)) this.pressed.add(k);
      this.held.add(k);
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    });
    target.addEventListener('keyup', (e) => this.held.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', () => { this.mouse.down = true; this.mouse.clicked = true; });
    target.addEventListener('mouseup', () => { this.mouse.down = false; });
  }
  isDown(...keys) { return keys.some((k) => this.held.has(k)); }
  wasPressed(...keys) { return keys.some((k) => this.pressed.has(k)); }
  endFrame() { this.pressed.clear(); this.mouse.clicked = false; }
}
