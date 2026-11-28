// Gobble Dash tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 618 };

/** Fixed simulation step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** How far the turkey must run to reach the forest gate and escape. */
export const ESCAPE_DISTANCE_M = 1500;
/** Pixels of scroll per metre of distance. */
export const PX_PER_M = 42;

export const TURKEY = {
  x: 300,
  width: 64,
  height: 74,
  slideHeight: 40,
  jumpVelocity: 880,
  gravity: 2350,
  coyote: 0.09,
  dashCharges: 3,
  dashTime: 0.55,
  dashMultiplier: 1.85,
  invulnerable: 1.4,
};

export const RUN = {
  startSpeed: 330,
  speedPerMetre: 0.16,
  maxSpeed: 640,
  threatStart: 22,
  threatHit: 27,
  threatDecay: 1.6,
  threatDashRelief: 7,
  lives: 3,
};

export const OBSTACLE = {
  fence: { width: 46, height: 74 },
  hay: { width: 74, height: 58 },
  pumpkin: { width: 84, height: 66 },
  oven: { width: 96, height: 128 },
  knife: { width: 30, height: 150 },
  cornPoints: 10,
  featherPoints: 50,
};

/** Stage bands: farmyard, barnyard, kitchen yard. */
export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: '#f7b267', skyTop: '#f4845f', hill: '#7d9b4a', hillFar: '#a8b878', ground: '#b07a3e', groundDark: '#8a5a28', sun: '#fff3b0' },
  { name: 'BARNYARD', from: 500, sky: '#f4845f', skyTop: '#c65d7b', hill: '#8a6d3b', hillFar: '#b08a4f', ground: '#9c6b32', groundDark: '#7a4e22', sun: '#ffd166' },
  { name: 'KITCHEN YARD', from: 1000, sky: '#5f4b8b', skyTop: '#2e294e', hill: '#4a3f5e', hillFar: '#6b5b8a', ground: '#6d4c2f', groundDark: '#4e3419', sun: '#f4e1c1' },
];

export const PALETTE = {
  turkeyBody: '#8a5230',
  turkeyDark: '#5e3517',
  turkeyLight: '#c98a4b',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#7a3b1e', '#f2c94c'],
  head: '#e8dcc8',
  beak: '#f2a541',
  wattle: '#e5534b',
  farmerShirt: '#3e6b8e',
  farmerOveralls: '#2f4d6d',
  farmerSkin: '#e8b98a',
  farmerHat: '#6b4a1f',
  ovenBody: '#3a3f4a',
  ovenDoor: '#22252c',
  ovenFire: '#ff7b24',
  knifeBlade: '#d7dde6',
  knifeHandle: '#4a2f1d',
  corn: '#f2c94c',
  feather: '#ffd166',
  text: '#fff8ec',
  textDark: '#3a2410',
  panel: 'rgba(43, 29, 18, 0.82)',
  danger: '#e5534b',
  safe: '#7bc96f',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Best score kept in this browser only. */
export const BEST_KEY = 'gobble-dash.best';
