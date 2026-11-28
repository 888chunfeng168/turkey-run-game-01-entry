// Gobble Dash — The Great Turkey Escape.
// A turkey runs from Farmer Jed's oven and carving knife across the farmyard,
// the barnyard and the kitchen yard, 1500 m to the forest gate.

import { FIELD, STEP, TURKEY, RUN, ESCAPE_DISTANCE_M, PX_PER_M, BEST_KEY } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, updateWorld, speedFor, stageFor, hitsObstacle, hitsPickup } from './world.js';
import { drawBackground, drawWorld, drawHUD, drawTitle, drawEnd, drawEndStats, drawPause, drawButton, buttonRects } from './render.js';
import { stageScene, autoplayDecision } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const diagEl = document.getElementById('diag');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');
const autoplay = params.get('autoplay') === '1';

const input = createInput(canvas);
const audio = createAudio();
const errors = [];
window.addEventListener('error', (event) => {
  errors.push(String(event.message || event.error || 'error'));
});

const game = {
  seed,
  screen: 'title',
  result: null,
  score: 0,
  distanceM: 0,
  lives: RUN.lives,
  dashCharges: TURKEY.dashCharges,
  threat: RUN.threatStart,
  best: 0,
  isNewBest: false,
  time: 0,
  world: createWorld(seed),
  turkey: {
    x: TURKEY.x,
    y: FIELD.groundY - TURKEY.height,
    width: TURKEY.width,
    height: TURKEY.height,
    vy: 0,
    onGround: true,
    sliding: false,
    runPhase: 0,
    dashTime: 0,
    invulnerable: 0,
    coyote: 0,
  },
  paused: false,
  muted: false,
  shake: 0,
  playSeconds: 0,
  dodged: 0,
};

try {
  game.best = Number(window.localStorage.getItem(BEST_KEY) || '0') || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try { window.localStorage.setItem(BEST_KEY, String(game.best)); } catch { /* private mode */ }
}

function resetRun() {
  game.world = createWorld(game.seed + Math.floor(Math.random() * 100000));
  game.screen = 'playing';
  game.result = null;
  game.score = 0;
  game.distanceM = 0;
  game.lives = RUN.lives;
  game.dashCharges = TURKEY.dashCharges;
  game.threat = RUN.threatStart;
  game.isNewBest = false;
  game.playSeconds = 0;
  game.dodged = 0;
  const t = game.turkey;
  t.y = FIELD.groundY - TURKEY.height;
  t.vy = 0;
  t.onGround = true;
  t.sliding = false;
  t.dashTime = 0;
  t.invulnerable = 0;
  t.runPhase = 0;
  audio.gobble();
  audio.startMusic();
  setStatus('Running! Jump the fences, slide under the carving knife, reach the forest gate.');
}

function endRun(result) {
  game.screen = 'over';
  game.result = result;
  audio.stopMusic();
  if (game.score > game.best) {
    game.best = game.score;
    game.isNewBest = true;
    saveBest();
  }
  if (result === 'caught') {
    audio.caught();
    setStatus(`Caught! Farmer Jed got you after ${Math.floor(game.distanceM)} metres. Score ${game.score}. Press Enter to run again.`);
  } else {
    audio.escaped();
    setStatus(`Escaped! You reached the forest gate after ${Math.floor(game.distanceM)} metres. Score ${game.score}. Press Enter to run again.`);
  }
}

function setStatus(text) {
  statusEl.textContent = text;
}

function turkeyBox() {
  const t = game.turkey;
  const height = t.sliding ? TURKEY.slideHeight : TURKEY.height;
  return { x: t.x + 8, y: t.y + (TURKEY.height - height), width: t.width - 16, height };
}

function farmerX() {
  // Jed starts off-screen left and closes in as the threat rises.
  return -150 + (game.threat / 100) * 380;
}

function doJump() {
  const t = game.turkey;
  if (game.screen !== 'playing') return;
  if (t.onGround || t.coyote > 0) {
    t.vy = -TURKEY.jumpVelocity;
    t.onGround = false;
    t.coyote = 0;
    t.sliding = false;
    audio.jump();
  }
}

function doDash() {
  const t = game.turkey;
  if (game.screen !== 'playing' || game.dashCharges <= 0 || t.dashTime > 0) return;
  game.dashCharges -= 1;
  t.dashTime = TURKEY.dashTime;
  t.invulnerable = Math.max(t.invulnerable, 0.6);
  game.threat = Math.max(0, game.threat - RUN.threatDashRelief);
  audio.dash();
}

function hitObstacle(obstacle) {
  const t = game.turkey;
  game.lives -= 1;
  game.threat = Math.min(100, game.threat + RUN.threatHit);
  t.invulnerable = TURKEY.invulnerable;
  t.vy = -320;
  t.onGround = false;
  game.shake = 0.35;
  audio.thud();
  audio.spotted();
  obstacle.passed = true;
  if (game.lives <= 0 || game.threat >= 100) {
    endRun('caught');
  } else {
    setStatus(`Ouch! ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left — Farmer Jed is closing in!`);
  }
}

function updatePlaying(dt, keys) {
  const t = game.turkey;
  const dashing = t.dashTime > 0;
  if (t.dashTime > 0) t.dashTime -= dt;
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (game.shake > 0) game.shake -= dt;

  const speed = speedFor(game.distanceM, dashing);
  game.world.scrollX += speed * dt;
  game.distanceM = game.world.scrollX / PX_PER_M;
  game.playSeconds += dt;
  updateWorld(game.world, game.world.scrollX);

  // Vertical physics.
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= FIELD.groundY - TURKEY.height) {
    t.y = FIELD.groundY - TURKEY.height;
    t.vy = 0;
    t.onGround = true;
    t.coyote = TURKEY.coyote;
  } else if (t.onGround) {
    t.onGround = false;
  }
  if (t.coyote > 0) t.coyote -= dt;

  // Slide.
  const wasSliding = t.sliding;
  t.sliding = keys.slide && t.onGround;
  if (t.sliding && !wasSliding) audio.slide();

  t.runPhase += dt * (dashing ? 22 : 13);

  // Threat slowly eases while the run is clean.
  game.threat = Math.max(0, game.threat - RUN.threatDecay * dt);

  const box = turkeyBox();
  for (const obstacle of game.world.obstacles) {
    if (!obstacle.passed && obstacle.x - game.world.scrollX + obstacle.width < t.x) {
      obstacle.passed = true;
      game.dodged += 1;
      game.score += 5;
    }
    if (t.invulnerable <= 0 && hitsObstacle(box, { ...obstacle, x: obstacle.x - game.world.scrollX }, game.time)) {
      hitObstacle(obstacle);
      if (game.screen !== 'playing') return;
    }
  }
  for (const pickup of game.world.pickups) {
    if (!pickup.taken && hitsPickup(box, { ...pickup, x: pickup.x - game.world.scrollX })) {
      pickup.taken = true;
      if (pickup.kind === 'corn') {
        game.score += 10;
        game.threat = Math.max(0, game.threat - 1);
        audio.pickup();
      } else {
        game.score += 50;
        game.dashCharges = Math.min(3, game.dashCharges + 1);
        audio.feather();
      }
    }
  }

  game.score = Math.max(game.score, Math.floor(game.distanceM));
  if (game.distanceM >= ESCAPE_DISTANCE_M) endRun('escaped');
}

// ---- Pointer buttons (title / end screens) ----

let viewScale = 1;
let viewOffsetX = 0;
let viewOffsetY = 0;

function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left - viewOffsetX) / viewScale,
    y: (clientY - rect.top - viewOffsetY) / viewScale,
  };
}

function clickButton(clientX, clientY) {
  const p = toLogical(clientX, clientY);
  const screen = game.screen === 'title' ? 'title' : game.result;
  for (const b of buttonRects(screen)) {
    if (p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height) {
      audio.unlock();
      if (b.id === 'start' || b.id === 'restart') resetRun();
      else if (b.id === 'menu') { game.screen = 'title'; }
      return true;
    }
  }
  return false;
}

canvas.addEventListener('pointerdown', (event) => {
  audio.unlock();
  if (game.screen === 'title' || game.screen === 'over') {
    clickButton(event.clientX, event.clientY);
  }
});

// ---- Main loop ----

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  viewScale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  viewOffsetX = (canvas.width - FIELD.width * viewScale) / 2;
  viewOffsetY = (canvas.height - FIELD.height * viewScale) / 2;
}
window.addEventListener('resize', resize);
resize();

function update(dt) {
  const keys = input.consume();
  if (keys.jump || keys.confirm || keys.dash || keys.pause) audio.unlock();
  if (keys.mute) {
    game.muted = audio.toggleMute();
    setStatus(game.muted ? 'Sound muted.' : 'Sound on.');
  }
  if (keys.pause && game.screen === 'playing') {
    game.paused = !game.paused;
    setStatus(game.paused ? 'Paused.' : 'Running!');
    if (game.paused) audio.stopMusic();
    else audio.startMusic();
  }
  if (game.screen === 'title' && keys.confirm) { audio.unlock(); resetRun(); return; }
  if (game.screen === 'over' && keys.confirm) { audio.unlock(); resetRun(); return; }
  if (game.screen !== 'playing' || game.paused) return;
  if (keys.jump) doJump();
  if (keys.dash) doDash();
  updatePlaying(dt, keys);
}

function render() {
  const stage = stageFor(game.distanceM);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOffsetX, viewOffsetY);
  if (game.shake > 0) {
    const s = game.shake * 22;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawBackground(ctx, stage, game.world.scrollX, game.time);
  if (game.screen === 'title') {
    drawTitle(ctx, game.best, game.time);
  } else {
    const world = { ...game.world, scrollX: game.world.scrollX };
    drawWorld(ctx, world, game.turkey, farmerX(), game.time);
    if (game.screen === 'playing' || game.screen === 'over') {
      drawHUD(ctx, {
        score: game.score,
        distanceM: game.distanceM,
        lives: game.lives,
        dashCharges: game.dashCharges,
        threat: game.threat,
        stage,
      });
    }
    if (game.screen === 'over') {
      drawEnd(ctx, game.result, game.time, farmerX());
      drawEndStats(ctx, game.score, game.distanceM, game.best, game.isNewBest);
      for (const b of buttonRects(game.result)) drawButton(ctx, b, b.id === 'restart');
    }
    if (game.paused) drawPause(ctx);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function writeDiag() {
  const resources = performance.getEntriesByType('resource').map((e) => e.name);
  const external = resources.filter((n) => !n.startsWith('data:') && !n.startsWith(window.location.origin));
  diagEl.textContent = JSON.stringify({
    state: game.screen,
    result: game.result,
    score: game.score,
    distance: Math.floor(game.distanceM),
    lives: game.lives,
    threat: Math.round(game.threat),
    dodged: game.dodged,
    playSeconds: Math.round(game.playSeconds * 10) / 10,
    errors,
    resourceCount: resources.length,
    externalRequests: external,
  });
}

let last = performance.now();
let acc = 0;
let diagCounter = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  game.time += elapsed;
  if (autoplay) {
    if (game.screen === 'title') resetRun();
    const decision = autoplayDecision(game);
    if (decision.jump) doJump();
    if (decision.slide) game.turkey.sliding = true;
  }
  acc += elapsed;
  let steps = 0;
  // A staged screenshot scene stays exactly as posed: no simulation.
  while (!shot && acc >= STEP && steps < 8) {
    update(STEP);
    acc -= STEP;
    steps += 1;
  }
  if (shot) acc = 0;
  render();
  diagCounter += 1;
  if (diagCounter % 20 === 0) writeDiag();
  requestAnimationFrame(frame);
}

if (shot) {
  if (!stageScene(game, shot)) {
    document.title = 'Gobble Dash — unknown shot';
  }
  game.paused = false;
} else {
  setStatus('Gobble Dash: press Enter or click Start to help the turkey escape Thanksgiving dinner.');
}
writeDiag();
requestAnimationFrame(frame);
