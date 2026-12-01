// Boot for Lumen Drift: input bindings (keyboard + mouse) and the
// screenshot demo states (?shot=play / ?shot=over).

import { Game } from './game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

function keyName(event) {
  return event.key.toLowerCase();
}

window.addEventListener('keydown', (event) => {
  const key = keyName(event);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  game.sounds.unlock();
  if (key === 'p' && (game.state === 'playing' || game.state === 'paused')) {
    game.togglePause();
    return;
  }
  if (key === 'm') {
    game.sounds.toggleMute();
    return;
  }
  if (key === 'r' && game.state === 'over') {
    game.start();
    return;
  }
  if (key === ' ' || key === 'enter') {
    game.pressStart();
    return;
  }
  game.keys.add(key);
});

window.addEventListener('keyup', (event) => {
  game.keys.delete(keyName(event));
});

function mousePosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const pos = mousePosition(event);
  game.mouse.x = pos.x;
  game.mouse.y = pos.y;
  game.mouse.active = true;
});

canvas.addEventListener('mousedown', (event) => {
  const pos = mousePosition(event);
  game.mouse.x = pos.x;
  game.mouse.y = pos.y;
  game.mouse.active = true;
  game.pressStart();
});

canvas.addEventListener('mouseleave', () => {
  game.mouse.active = false;
});

canvas.addEventListener('touchstart', (event) => {
  event.preventDefault();
  const touch = event.touches[0];
  if (!touch) return;
  const pos = mousePosition(touch);
  game.mouse.x = pos.x;
  game.mouse.y = pos.y;
  game.mouse.active = true;
  game.pressStart();
}, { passive: false });

canvas.addEventListener('touchmove', (event) => {
  event.preventDefault();
  const touch = event.touches[0];
  if (!touch) return;
  const pos = mousePosition(touch);
  game.mouse.x = pos.x;
  game.mouse.y = pos.y;
  game.mouse.active = true;
}, { passive: false });

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'play' || shot === 'over') game.applyShotMode(shot);

game.run();
