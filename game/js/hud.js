// The HUD: score across the top, lives in the top-left corner, wave in the
// top-right corner, plus title, pause and game-over screens.

export function drawHud(ctx, width, state) {
  ctx.save();
  ctx.textBaseline = 'top';
  // Score, centred at the top.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px "Segoe UI", Verdana, sans-serif';
  ctx.fillText(`SCORE ${state.score}`, width / 2, 10);
  if (state.combo > 1) {
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 17px "Segoe UI", Verdana, sans-serif';
    ctx.fillText(`COMBO x${state.combo}`, width / 2, 48);
  }
  // Lives in the top-left corner.
  ctx.textAlign = 'left';
  ctx.font = '700 17px "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = '#8f97c9';
  ctx.fillText('LIVES', 16, 14);
  for (let i = 0; i < state.maxLives; i++) {
    const x = 24 + i * 30;
    const y = 46;
    ctx.fillStyle = i < state.lives ? '#ff2e63' : 'rgba(143,151,201,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 5);
    ctx.bezierCurveTo(x - 9, y - 4, x - 4, y - 12, x, y - 5);
    ctx.bezierCurveTo(x + 4, y - 12, x + 9, y - 4, x, y + 5);
    ctx.fill();
  }
  // Wave in the top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8f97c9';
  ctx.fillText('WAVE', width - 16, 14);
  ctx.fillStyle = '#2de2ff';
  ctx.font = '700 30px "Segoe UI", Verdana, sans-serif';
  ctx.fillText(String(state.wave), width - 16, 32);
  // Shards caught this wave, as a thin progress bar under the score.
  const progress = state.caughtThisWave / state.waveGoal;
  ctx.fillStyle = 'rgba(143,151,201,0.3)';
  ctx.fillRect(width / 2 - 90, 74, 180, 5);
  ctx.fillStyle = '#7a5cff';
  ctx.fillRect(width / 2 - 90, 74, 180 * Math.min(1, progress), 5);
  ctx.restore();
}

function dimScreen(ctx, width, height) {
  ctx.fillStyle = 'rgba(5, 6, 15, 0.72)';
  ctx.fillRect(0, 0, width, height);
}

function centreText(ctx, width, y, text, font, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, width / 2, y);
  ctx.restore();
}

export function drawTitle(ctx, width, height, best) {
  dimScreen(ctx, width, height);
  centreText(ctx, width, height * 0.3, 'LUMEN DRIFT', '700 64px "Segoe UI", Verdana, sans-serif', '#2de2ff');
  centreText(ctx, width, height * 0.3 + 52, 'catch the light  ·  dodge the void', '400 20px "Segoe UI", Verdana, sans-serif', '#c9cdea');
  centreText(ctx, width, height * 0.52, 'Move with ← → ↑ ↓ / WASD or your mouse', '400 18px "Segoe UI", Verdana, sans-serif', '#8f97c9');
  centreText(ctx, width, height * 0.52 + 30, 'Shards +10  ·  Gold shards +50  ·  Mines cost a life', '400 18px "Segoe UI", Verdana, sans-serif', '#8f97c9');
  centreText(ctx, width, height * 0.52 + 60, 'Chain catches to raise your combo multiplier', '400 18px "Segoe UI", Verdana, sans-serif', '#8f97c9');
  centreText(ctx, width, height * 0.72, 'PRESS SPACE OR CLICK TO START', '700 22px "Segoe UI", Verdana, sans-serif', '#ffd166');
  if (best > 0) {
    centreText(ctx, width, height * 0.72 + 36, `BEST ${best}`, '700 18px "Segoe UI", Verdana, sans-serif', '#8f97c9');
  }
}

export function drawPaused(ctx, width, height) {
  dimScreen(ctx, width, height);
  centreText(ctx, width, height * 0.45, 'PAUSED', '700 48px "Segoe UI", Verdana, sans-serif', '#ffffff');
  centreText(ctx, width, height * 0.45 + 48, 'Press P to resume', '400 18px "Segoe UI", Verdana, sans-serif', '#8f97c9');
}

export function drawGameOver(ctx, width, height, state) {
  dimScreen(ctx, width, height);
  centreText(ctx, width, height * 0.3, 'GAME OVER', '700 60px "Segoe UI", Verdana, sans-serif', '#ff2e63');
  centreText(ctx, width, height * 0.3 + 66, `FINAL SCORE  ${state.score}`, '700 30px "Segoe UI", Verdana, sans-serif', '#ffffff');
  centreText(ctx, width, height * 0.3 + 112, `Wave reached ${state.wave}  ·  ${state.caught} shards caught  ·  ${state.nearMissTotal} near misses`, '400 19px "Segoe UI", Verdana, sans-serif', '#c9cdea');
  if (state.score >= state.best && state.score > 0) {
    centreText(ctx, width, height * 0.3 + 146, 'NEW BEST!', '700 22px "Segoe UI", Verdana, sans-serif', '#ffd166');
  } else if (state.best > 0) {
    centreText(ctx, width, height * 0.3 + 146, `Best ${state.best}`, '400 18px "Segoe UI", Verdana, sans-serif', '#8f97c9');
  }
  centreText(ctx, width, height * 0.66, 'PRESS R OR CLICK TO PLAY AGAIN', '700 22px "Segoe UI", Verdana, sans-serif', '#ffd166');
}
