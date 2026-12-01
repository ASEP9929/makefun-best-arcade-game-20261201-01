// The player's light-skiff: movement, drawing and its catch radius.

export const SKIFF_RADIUS = 26;

export class Skiff {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.x = width / 2;
    this.y = height - 90;
    this.vx = 0;
    this.vy = 0;
    this.speed = 520;
    this.tilt = 0;
    this.thrust = 0;
  }

  reset() {
    this.x = this.width / 2;
    this.y = this.height - 90;
    this.vx = 0;
    this.vy = 0;
    this.tilt = 0;
  }

  move(keys, mouse, dt) {
    let ax = 0;
    let ay = 0;
    if (keys.has('arrowleft') || keys.has('a')) ax -= 1;
    if (keys.has('arrowright') || keys.has('d')) ax += 1;
    if (keys.has('arrowup') || keys.has('w')) ay -= 1;
    if (keys.has('arrowdown') || keys.has('s')) ay += 1;
    if (ax !== 0 || ay !== 0) {
      const len = Math.hypot(ax, ay);
      this.vx = (ax / len) * this.speed;
      this.vy = (ay / len) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.thrust = 1;
    } else if (mouse.active) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const step = Math.min(dist, this.speed * dt * 1.15);
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
        this.vx = (dx / dist) * this.speed;
        this.thrust = 0.7;
      } else {
        this.vx = 0;
        this.vy = 0;
        this.thrust = 0;
      }
    } else {
      this.vx = 0;
      this.vy = 0;
      this.thrust = 0;
    }
    const margin = SKIFF_RADIUS + 4;
    this.x = Math.max(margin, Math.min(this.width - margin, this.x));
    this.y = Math.max(this.height * 0.25, Math.min(this.height - margin - 8, this.y));
    this.tilt += ((this.vx / this.speed) * 0.35 - this.tilt) * Math.min(1, dt * 10);
  }

  draw(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt);
    // Engine glow.
    const flame = 14 + Math.sin(time * 30) * 4 + this.thrust * 12;
    const glow = ctx.createRadialGradient(0, 22, 2, 0, 22, flame + 16);
    glow.addColorStop(0, 'rgba(255, 190, 80, 0.9)');
    glow.addColorStop(1, 'rgba(255, 90, 40, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 22, 10, flame, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hull: a swept dart in cyan with a violet spine.
    ctx.fillStyle = '#2de2ff';
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(20, 14);
    ctx.lineTo(8, 20);
    ctx.lineTo(0, 12);
    ctx.lineTo(-8, 20);
    ctx.lineTo(-20, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a5cff';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(6, 10);
    ctx.lineTo(-6, 10);
    ctx.closePath();
    ctx.fill();
    // Cockpit light.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -8, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Catch ring.
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 226, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x, this.y, SKIFF_RADIUS + 6 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
