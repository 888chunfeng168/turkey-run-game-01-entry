// The world ahead of the turkey: obstacles, corn, feathers and the stage
// bands. Spawning is driven by distance, so the same seed replays the same run.

import { FIELD, OBSTACLE, STAGES } from './config.js';
import { makeRng, range, pick, chance } from './rng.js';

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.from) stage = s;
  return stage;
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    seed,
    // distance (px) at which the next obstacle / pickup group spawns
    nextObstacleAt: 900,
    nextPickupAt: 650,
    obstacles: [],
    pickups: [],
    decorations: [],
    scrollX: 0,
    distanceM: 0,
  };
}

/** Speed in px/s for a given distance, capped. */
export function speedFor(distanceM, dashing) {
  const base = Math.min(330 + distanceM * 0.16, 640);
  return dashing ? base * 1.85 : base;
}

function spawnObstacle(world, x) {
  const d = world.distanceM;
  const table = ['fence', 'fence', 'hay', 'pumpkin'];
  if (d > 180) table.push('knife', 'knife');
  if (d > 420) table.push('oven');
  if (d > 900) table.push('oven', 'knife');
  const kind = pick(world.rng, table);
  const size = OBSTACLE[kind];
  const obstacle = {
    kind,
    x,
    y: FIELD.groundY - size.height,
    width: size.width,
    height: size.height,
    passed: false,
    // knife pendulum state
    angle: range(world.rng, -0.5, 0.5),
    swingSpeed: range(world.rng, 1.4, 2.2) * (chance(world.rng, 0.5) ? 1 : -1),
    seed: world.rng(),
  };
  // A knife hangs from a branch above the path: its blade sweeps low.
  if (kind === 'knife') {
    obstacle.y = FIELD.groundY - size.height;
    obstacle.pivotY = FIELD.groundY - size.height - 26;
  }
  world.obstacles.push(obstacle);
}

function spawnPickup(world, x, kind) {
  const y = kind === 'feather'
    ? FIELD.groundY - 190
    : (chance(world.rng, 0.5) ? FIELD.groundY - 46 : FIELD.groundY - 175);
  world.pickups.push({ kind, x, y, taken: false, bob: world.rng() * Math.PI * 2 });
}

function spawnDecoration(world, x) {
  const kind = pick(world.rng, ['pumpkin', 'fencepost', 'flower', 'mushroom', 'leafpile']);
  world.decorations.push({ kind, x, seed: world.rng() });
}

/** Advance spawning as the world scrolls. Called with the absolute scroll. */
export function updateWorld(world, scrollX) {
  world.scrollX = scrollX;
  world.distanceM = scrollX / 42;
  while (world.nextObstacleAt < scrollX + FIELD.width + 500) {
    spawnObstacle(world, world.nextObstacleAt);
    const gap = range(world.rng, 340, 620) - Math.min(140, world.distanceM * 0.06);
    world.nextObstacleAt += Math.max(260, gap);
    // Sometimes a corn trail leads over the obstacle.
    if (chance(world.rng, 0.55)) {
      const ox = world.nextObstacleAt - gap * 0.5;
      for (let i = 0; i < 3; i++) spawnPickup(world, ox + i * 44, 'corn');
    }
    if (chance(world.rng, 0.16)) spawnPickup(world, world.nextObstacleAt + range(world.rng, 60, 200), 'feather');
  }
  while (world.nextPickupAt < scrollX + FIELD.width + 300) {
    spawnPickup(world, world.nextPickupAt, 'corn');
    world.nextPickupAt += range(world.rng, 520, 900);
  }
  const decoCount = world.decorations.length;
  const lastDecoX = decoCount ? world.decorations[decoCount - 1].x : 0;
  let x = Math.max(lastDecoX + 120, scrollX - 100);
  while (x < scrollX + FIELD.width + 200) {
    spawnDecoration(world, x);
    x += range(world.rng, 130, 320);
  }
  // Drop what fell far behind.
  const cut = scrollX - 300;
  world.obstacles = world.obstacles.filter((o) => o.x + o.width > cut);
  world.pickups = world.pickups.filter((p) => p.x > cut && !p.taken);
  world.decorations = world.decorations.filter((d) => d.x > cut);
}

/** Axis-aligned overlap test between the turkey box and an obstacle. */
export function hitsObstacle(turkeyBox, obstacle, time) {
  if (obstacle.kind === 'knife') {
    // The blade hangs and swings: its danger zone is a narrow low box that
    // moves with the swing angle. The blade's tip sits just above a sliding
    // turkey's head, so sliding under it is safe and standing is not.
    const swing = Math.sin(time * obstacle.swingSpeed + obstacle.seed * 6) * 46;
    const bladeX = obstacle.x + swing;
    const bladeTop = obstacle.pivotY + 98;
    const bladeBottom = obstacle.pivotY + 138;
    return turkeyBox.x + turkeyBox.width > bladeX + 4
      && turkeyBox.x < bladeX + 26
      && turkeyBox.y + turkeyBox.height > bladeTop
      && turkeyBox.y < bladeBottom;
  }
  return turkeyBox.x + turkeyBox.width > obstacle.x + 6
    && turkeyBox.x < obstacle.x + obstacle.width - 6
    && turkeyBox.y + turkeyBox.height > obstacle.y + 8
    && turkeyBox.y < obstacle.y + obstacle.height;
}

export function hitsPickup(turkeyBox, pickup) {
  const cx = pickup.x + 16;
  const cy = pickup.y + 16;
  return cx > turkeyBox.x - 6 && cx < turkeyBox.x + turkeyBox.width + 6
    && cy > turkeyBox.y - 6 && cy < turkeyBox.y + turkeyBox.height + 6;
}
