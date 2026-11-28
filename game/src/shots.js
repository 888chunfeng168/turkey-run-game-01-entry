// Deterministic staged scenes for screenshots: ?shot=start|play|caught|escaped
// with an optional &seed=. Each one poses the real game in that state, so a
// screenshot is a true render of the game's own code, never a mock-up.

import { updateWorld, createWorld } from './world.js';
import { FIELD, ESCAPE_DISTANCE_M } from './config.js';

function baseGame(game) {
  game.world = createWorld(game.seed);
  game.turkey.vy = 0;
  game.turkey.onGround = true;
  game.turkey.sliding = false;
  game.turkey.dashTime = 0;
  game.turkey.invulnerable = 0;
  game.turkey.runPhase = 1.2;
}

export function stageScene(game, shot) {
  baseGame(game);
  if (shot === 'start') {
    game.screen = 'title';
    game.best = 2450;
    game.time = 2.4;
    return;
  }
  if (shot === 'play') {
    game.screen = 'playing';
    // Mid-run: 342 m in, barnyard stage, turkey mid-jump over a fence with
    // an oven and a swinging knife ahead, corn trail, farmer closing in.
    game.world.scrollX = 342 * 42;
    game.world.distanceM = 342;
    game.distanceM = 342;
    updateWorld(game.world, game.world.scrollX);
    // Pose the action: a fence right under the jumping turkey, an oven and a
    // swinging knife ahead, a corn trail arcing over the fence.
    const sx = game.world.scrollX;
    game.world.obstacles.push(
      { kind: 'fence', x: sx + 330, y: FIELD.groundY - 74, width: 46, height: 74, passed: false, angle: 0, swingSpeed: 1.8, seed: 0.3 },
      { kind: 'oven', x: sx + 700, y: FIELD.groundY - 128, width: 96, height: 128, passed: false, angle: 0, swingSpeed: 1.8, seed: 0.3 },
      { kind: 'knife', x: sx + 980, y: FIELD.groundY - 150, width: 30, height: 150, passed: false, angle: 0, swingSpeed: 1.8, seed: 0.3, pivotY: FIELD.groundY - 176 },
    );
    for (let i = 0; i < 3; i++) {
      game.world.pickups.push({ kind: 'corn', x: sx + 300 + i * 44, y: FIELD.groundY - 190, taken: false, bob: i });
    }
    game.turkey.y = FIELD.groundY - 74 - 96;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.turkey.runPhase = 2.1;
    game.score = 1230;
    game.lives = 3;
    game.dashCharges = 2;
    game.threat = 58;
    game.time = 6.5;
    return;
  }
  if (shot === 'caught') {
    game.screen = 'over';
    game.result = 'caught';
    game.score = 1870;
    game.distanceM = 612;
    game.lives = 0;
    game.threat = 100;
    game.world.scrollX = 612 * 42;
    game.world.distanceM = 612;
    updateWorld(game.world, game.world.scrollX);
    game.best = 2450;
    game.isNewBest = false;
    game.time = 3.1;
    return;
  }
  if (shot === 'escaped') {
    game.screen = 'over';
    game.result = 'escaped';
    game.score = 6240;
    game.distanceM = ESCAPE_DISTANCE_M;
    game.lives = 3;
    game.threat = 8;
    // Gate just right of the end panel, fully visible.
    game.world.scrollX = ESCAPE_DISTANCE_M * 42 - 1120;
    game.world.distanceM = ESCAPE_DISTANCE_M;
    updateWorld(game.world, game.world.scrollX);
    game.best = 6240;
    game.isNewBest = true;
    game.time = 4.2;
    return;
  }
  return false;
}

/** A tiny bot for headless self-test: ?autoplay=1&seed=N.
 * Jump timing: a jump carries the turkey ~250 px at opening speed, so it
 * must start late enough to still be airborne past the obstacle's far edge
 * (under 150 px out), but early enough to be high when crossing it. */
export function autoplayDecision(game) {
  const turkey = game.turkey;
  const ahead = game.world.obstacles
    .filter((o) => o.x - game.world.scrollX > turkey.x - 40 && o.x - game.world.scrollX < turkey.x + 320)
    .sort((a, b) => a.x - b.x)[0];
  if (!ahead) return { jump: false, slide: false };
  const dist = ahead.x - game.world.scrollX - turkey.x;
  if (ahead.kind === 'knife') {
    // Sliding under the blade is safest; a well-timed jump clears it too.
    if (turkey.onGround && dist < 175) return { jump: false, slide: true };
    return { jump: dist < 150 && dist > 30 && turkey.onGround, slide: false };
  }
  return { jump: dist < 150 && dist > 20 && turkey.onGround, slide: false };
}
