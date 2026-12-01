// Falling things: lumen shards to catch, golden shards worth more, and
// void mines to dodge. Spawning, falling, drawing and off-screen checks.

export const SHARD_VALUE = 10;
export const GOLD_VALUE = 50;

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export class Faller {
  constructor(kind, x, y, speed, drift) {
    this.kind = kind; // 'shard' | 'gold' | 'mine'
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.drift = drift;
    this.radius = kind === 'mine' ? 20 : kind === 'gold' ? 13 : 11;
    this.spin = rand(0, Math.PI * 2);
    this.spinSpeed = rand(-2.4, 2.4);
    this.pulse = rand(0, Math.PI * 2);
  }

  update(dt) {
    this.y += this.speed * dt;
    this.x += Math.sin(this.y * 0.012 + this.drift) * 22 * dt;
    this.spin += this.spinSpeed * dt;
    this.pulse += dt * 5;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.kind === 'mine') {
      const blink = 0.55 + Math.sin(this.pulse * 2) * 0.25;
      ctx.fillStyle = `rgba(255, 46, 99, ${blink})`;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff2e63';
      ctx.lineWidth = 2.5;
      ctx.rotate(this.spin);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -this.radius - 2);
        ctx.lineTo(0, -this.radius - 10);
        ctx.stroke();
      }
      ctx.fillStyle = '#1a0510';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff2e63';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const gold = this.kind === 'gold';
      ctx.rotate(this.spin);
      const size = this.radius + Math.sin(this.pulse) * 1.5;
      ctx.shadowColor = gold ? '#ffd166' : '#2de2ff';
      ctx.shadowBlur = 16;
      ctx.fillStyle = gold ? '#ffd166' : '#2de2ff';
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.72, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-size * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.45);
      ctx.lineTo(size * 0.32, 0);
      ctx.lineTo(0, size * 0.45);
      ctx.lineTo(-size * 0.32, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export class Spawner {
  constructor(width) {
    this.width = width;
    this.timer = 0;
    this.mineTimer = 0;
  }

  reset() {
    this.timer = 0;
    this.mineTimer = 0;
  }

  spawn(fallers, wave, dt) {
    this.timer -= dt;
    this.mineTimer -= dt;
    const shardInterval = Math.max(0.32, 0.85 - wave * 0.06);
    if (this.timer <= 0) {
      this.timer = shardInterval * rand(0.7, 1.3);
      const gold = Math.random() < 0.1 + wave * 0.008;
      fallers.push(new Faller(
        gold ? 'gold' : 'shard',
        rand(30, this.width - 30),
        -20,
        rand(120, 170) + wave * 16,
        rand(0, Math.PI * 2),
      ));
    }
    const mineInterval = Math.max(1.1, 2.6 - wave * 0.16);
    if (this.mineTimer <= 0) {
      this.mineTimer = mineInterval * rand(0.8, 1.4);
      fallers.push(new Faller(
        'mine',
        rand(40, this.width - 40),
        -26,
        rand(100, 140) + wave * 14,
        rand(0, Math.PI * 2),
      ));
    }
  }
}
