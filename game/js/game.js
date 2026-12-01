// Lumen Drift: state machine, game loop, collisions, scoring, waves and
// the drifting starfield background.

import { Skiff, SKIFF_RADIUS } from './player.js';
import { Faller, Spawner, SHARD_VALUE, GOLD_VALUE } from './fallers.js';
import { burst, updateParticles, drawParticles } from './particles.js';
import { SoundBank } from './audio.js';
import { drawHud, drawTitle, drawPaused, drawGameOver } from './hud.js';

export const WIDTH = 960;
export const HEIGHT = 600;
const MAX_LIVES = 3;
const WAVE_GOAL = 18;
const BEST_KEY = 'lumen-drift-best';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.skiff = new Skiff(WIDTH, HEIGHT);
    this.spawner = new Spawner(WIDTH);
    this.sounds = new SoundBank();
    this.keys = new Set();
    this.mouse = { x: WIDTH / 2, y: HEIGHT - 90, active: false };
    this.fallers = [];
    this.particles = [];
    this.stars = this.makeStars();
    this.state = 'title'; // 'title' | 'playing' | 'paused' | 'over'
    this.score = 0;
    this.best = this.loadBest();
    this.lives = MAX_LIVES;
    this.wave = 1;
    this.combo = 1;
    this.caught = 0;
    this.caughtThisWave = 0;
    this.flash = 0;
    this.time = 0;
    this.lastTick = 0;
    this.shake = 0;
    this.banner = '';
    this.bannerTime = 0;
    this.nearMissTotal = 0;
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // Best score is a nicety; play continues without storage.
    }
  }

  makeStars() {
    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        size: 0.6 + Math.random() * 1.8,
        speed: 12 + Math.random() * 42,
        twinkle: Math.random() * Math.PI * 2,
      });
    }
    return stars;
  }

  start() {
    this.sounds.unlock();
    this.skiff.reset();
    this.spawner.reset();
    this.fallers = [];
    this.particles = [];
    this.score = 0;
    this.lives = MAX_LIVES;
    this.wave = 1;
    this.combo = 1;
    this.caught = 0;
    this.caughtThisWave = 0;
    this.flash = 0;
    this.shake = 0;
    this.banner = '';
    this.bannerTime = 0;
    this.nearMissTotal = 0;
    this.state = 'playing';
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  pressStart() {
    this.sounds.unlock();
    if (this.state === 'title' || this.state === 'over') this.start();
    else if (this.state === 'paused') this.state = 'playing';
  }

  catchFaller(faller) {
    const gold = faller.kind === 'gold';
    const base = gold ? GOLD_VALUE : SHARD_VALUE;
    // Risk bonus: catching a shard while a mine is close pays double.
    const nearMine = this.fallers.some(
      (other) => other.kind === 'mine' && Math.hypot(other.x - faller.x, other.y - faller.y) < 130,
    );
    const gained = base * this.combo * (nearMine ? 2 : 1);
    this.score += gained;
    this.caught += 1;
    this.caughtThisWave += 1;
    this.combo = Math.min(9, this.combo + 1);
    burst(this.particles, faller.x, faller.y, gold ? '#ffd166' : '#2de2ff', gold ? 26 : 14, 260);
    if (gold) this.sounds.catchGold();
    else this.sounds.catchShard(this.combo);
    if (this.caughtThisWave >= WAVE_GOAL) this.nextWave();
  }

  nextWave() {
    this.wave += 1;
    this.caughtThisWave = 0;
    this.flash = 0.5;
    this.banner = `WAVE ${this.wave}`;
    this.bannerTime = 1.6;
    this.sounds.waveClear();
    burst(this.particles, WIDTH / 2, 120, '#7a5cff', 40, 320);
  }

  nearMiss(mine) {
    // A mine that slips past just beside the skiff pays for the risk.
    this.score += 5;
    this.nearMissTotal += 1;
    burst(this.particles, mine.x, mine.y, '#ff2e63', 8, 140);
  }

  hitMine(faller) {
    this.lives -= 1;
    this.combo = 1;
    this.shake = 14;
    this.flash = 0.35;
    burst(this.particles, faller.x, faller.y, '#ff2e63', 34, 340);
    this.sounds.hitMine();
    if (this.lives <= 0) this.endGame();
  }

  endGame() {
    this.state = 'over';
    if (this.score > this.best) {
      this.best = this.score;
      this.saveBest();
    }
    this.sounds.gameOver();
  }

  update(dt) {
    this.time += dt;
    for (const star of this.stars) {
      star.y += star.speed * dt;
      star.twinkle += dt * 3;
      if (star.y > HEIGHT) {
        star.y = -2;
        star.x = Math.random() * WIDTH;
      }
    }
    if (this.flash > 0) this.flash -= dt;
    if (this.bannerTime > 0) this.bannerTime -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 40);
    updateParticles(this.particles, dt);
    if (this.state !== 'playing') return;
    this.skiff.move(this.keys, this.mouse, dt);
    this.spawner.spawn(this.fallers, this.wave, dt);
    for (let i = this.fallers.length - 1; i >= 0; i--) {
      const faller = this.fallers[i];
      faller.update(dt);
      const dist = Math.hypot(faller.x - this.skiff.x, faller.y - this.skiff.y);
      if (dist < faller.radius + SKIFF_RADIUS) {
        if (faller.kind === 'mine') this.hitMine(faller);
        else this.catchFaller(faller);
        this.fallers.splice(i, 1);
        continue;
      }
      if (faller.y - faller.radius > HEIGHT) {
        if (faller.kind !== 'mine') this.combo = 1;
        this.fallers.splice(i, 1);
      }
      if (faller.kind === 'mine' && !faller.nearMissed
        && faller.y > this.skiff.y + SKIFF_RADIUS
        && Math.abs(faller.x - this.skiff.x) < SKIFF_RADIUS + faller.radius + 26) {
        faller.nearMissed = true;
        this.nearMiss(faller);
      }
    }
  }

  drawBackground() {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#0a0b26');
    grad.addColorStop(0.55, '#070818');
    grad.addColorStop(1, '#12082b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (const star of this.stars) {
      ctx.globalAlpha = 0.35 + Math.sin(star.twinkle) * 0.25;
      ctx.fillStyle = '#c9cdea';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // Distant nebula bands.
    ctx.fillStyle = 'rgba(122, 92, 255, 0.07)';
    ctx.beginPath();
    ctx.ellipse(180, 130, 260, 70, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(45, 226, 255, 0.06)';
    ctx.beginPath();
    ctx.ellipse(760, 420, 300, 80, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    this.drawBackground();
    for (const faller of this.fallers) faller.draw(ctx);
    drawParticles(this.particles, ctx);
    if (this.state !== 'over') this.skiff.draw(ctx, this.time);
    ctx.restore();
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(122, 92, 255, ${this.flash * 0.35})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    drawHud(ctx, WIDTH, {
      score: this.score,
      lives: this.lives,
      maxLives: MAX_LIVES,
      wave: this.wave,
      combo: this.combo,
      caughtThisWave: this.caughtThisWave,
      waveGoal: WAVE_GOAL,
    });
    if (this.bannerTime > 0 && this.banner !== '') {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.bannerTime);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 44px "Segoe UI", Verdana, sans-serif';
      ctx.fillStyle = '#ffd166';
      ctx.fillText(this.banner, WIDTH / 2, HEIGHT * 0.42);
      ctx.restore();
    }
    if (this.state === 'title') {
      drawTitle(ctx, WIDTH, HEIGHT, this.best);
    } else if (this.state === 'paused') {
      drawPaused(ctx, WIDTH, HEIGHT);
    } else if (this.state === 'over') {
      drawGameOver(ctx, WIDTH, HEIGHT, {
        score: this.score,
        wave: this.wave,
        caught: this.caught,
        best: this.best,
        nearMissTotal: this.nearMissTotal,
      });
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.lastTick) / 1000 || 0.016);
    this.lastTick = now;
    this.update(dt);
    this.draw();
  }

  run() {
    const loop = (now) => {
      this.frame(now);
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }

  // Demo states used only to capture honest screenshots of real game states.
  applyShotMode(mode) {
    if (mode === 'play') {
      this.start();
      this.score = 1240;
      this.combo = 4;
      this.wave = 3;
      this.caught = 27;
      this.caughtThisWave = 9;
      this.fallers = [
        new Faller('shard', 300, 180, 0, 0.5),
        new Faller('shard', 620, 120, 0, 2.1),
        new Faller('gold', 480, 260, 0, 1.2),
        new Faller('mine', 700, 200, 0, 0.3),
        new Faller('mine', 210, 330, 0, 1.8),
        new Faller('shard', 820, 300, 0, 2.8),
      ];
      this.skiff.x = 480;
      this.skiff.y = 480;
      burst(this.particles, 480, 430, '#2de2ff', 18, 220);
    } else if (mode === 'over') {
      this.start();
      this.score = 2380;
      this.wave = 5;
      this.caught = 61;
      this.lives = 0;
      this.best = 2000;
      this.endGame();
      this.fallers = [
        new Faller('mine', 640, 420, 0, 0.9),
        new Faller('shard', 250, 300, 0, 1.5),
      ];
    }
  }
}
