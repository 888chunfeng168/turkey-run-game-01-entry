// Procedural art: every character and prop is drawn with canvas paths, so
// the game ships no image files. The turkey, the farmer, the oven, the
// carving knife, corn and the golden feather all live here.

import { PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The hero turkey. runPhase drives the leg cycle; sliding squashes it. */
export function drawTurkey(ctx, x, y, width, height, runPhase, sliding, invulnerable, blink) {
  ctx.save();
  ctx.translate(x + width / 2, y + height);
  if (invulnerable && blink) ctx.globalAlpha = 0.45;
  const squash = sliding ? 0.55 : 1;
  const legSwing = sliding ? 0.15 : Math.sin(runPhase) * 0.5;

  // Fanned tail feathers behind the body.
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = PALETTE.tail[i];
    ctx.beginPath();
    ctx.ellipse(-26, -34 * squash, 9, 30 * squash, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(-26, -56 * squash, 3.5, 9 * squash, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, scrambling.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8); ctx.lineTo(-6 + legSwing * 14, 0);
  ctx.moveTo(8, -8); ctx.lineTo(8 - legSwing * 14, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -30 * squash, 26, 28 * squash);
  ctx.fillStyle = PALETTE.turkeyLight;
  ellipse(ctx, 6, -24 * squash, 15, 17 * squash);

  // Wing.
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.save();
  ctx.translate(-2, -30 * squash);
  ctx.rotate(legSwing * 0.35);
  ellipse(ctx, 0, 0, 16, 11 * squash);
  ctx.restore();

  // Head and neck.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.fillRect(14, -62 * squash, 9, 26 * squash);
  ctx.fillStyle = PALETTE.head;
  ellipse(ctx, 22, -64 * squash, 12, 11);
  // Beak.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(32, -66 * squash); ctx.lineTo(46, -61 * squash); ctx.lineTo(32, -58 * squash);
  ctx.closePath(); ctx.fill();
  // Wattle.
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(30, -54 * squash, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye, wide with panic.
  ctx.fillStyle = '#fff';
  ellipse(ctx, 24, -67 * squash, 4.5, 4.5);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 25.5, -67 * squash, 2.2, 2.2);
  // Snood.
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(34, -60 * squash, 2, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Farmer Jed, chasing from behind with a pitchfork. */
export function drawFarmer(ctx, x, y, width, height, runPhase, angry) {
  ctx.save();
  ctx.translate(x + width / 2, y + height);
  const swing = Math.sin(runPhase) * 0.55;

  // Legs in overalls, pumping.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -34); ctx.lineTo(-8 + swing * 18, 0);
  ctx.moveTo(8, -34); ctx.lineTo(8 - swing * 18, 0);
  ctx.stroke();

  // Body: shirt and overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-20, -78, 40, 46);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-20, -52, 40, 22);
  ctx.fillStyle = '#d8b13c';
  ctx.fillRect(-20, -52, 40, 4);
  // Buttons.
  ctx.fillStyle = '#ffd166';
  ellipse(ctx, -8, -44, 2.5, 2.5);
  ellipse(ctx, 8, -44, 2.5, 2.5);

  // Arms: one pumping, one gripping the pitchfork.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, -70); ctx.lineTo(-30, -52 + swing * 10);
  ctx.stroke();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(22, -78); ctx.lineTo(34, -116);
  ctx.stroke();
  // Pitchfork tines.
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(34 + i * 7, -116); ctx.lineTo(34 + i * 7, -132);
    ctx.stroke();
  }

  // Head, red with effort.
  ctx.fillStyle = angry ? '#d96a4a' : PALETTE.farmerSkin;
  ellipse(ctx, 0, -92, 15, 14);
  // Angry brows.
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -100); ctx.lineTo(-2, -97);
  ctx.moveTo(9, -100); ctx.lineTo(2, -97);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#fff';
  ellipse(ctx, -6, -94, 3, 3);
  ellipse(ctx, 6, -94, 3, 3);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, -5, -94, 1.5, 1.5);
  ellipse(ctx, 7, -94, 1.5, 1.5);
  // Moustache and open shouting mouth.
  ctx.fillStyle = '#5e3517';
  ctx.fillRect(-9, -86, 18, 4);
  ctx.fillStyle = '#7a1f1f';
  ellipse(ctx, 0, -79, 5, 3.5);

  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -104, 22, 5);
  ctx.beginPath();
  ctx.ellipse(0, -108, 12, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#d8b13c';
  ctx.fillRect(-12, -108, 24, 3);
  ctx.restore();
}

/** A hot oven with a glowing door and a pie on top. */
export function drawOven(ctx, x, y, width, height, time) {
  ctx.save();
  ctx.translate(x, y);
  const glow = 0.55 + Math.sin(time * 5) * 0.2;
  // Body.
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#4a5060';
  ctx.fillRect(0, 0, width, 10);
  // Legs.
  ctx.fillStyle = '#22252c';
  ctx.fillRect(6, height - 8, 8, 8);
  ctx.fillRect(width - 14, height - 8, 8, 8);
  // Glowing door window.
  ctx.fillStyle = PALETTE.ovenDoor;
  ctx.fillRect(14, 34, width - 28, 54);
  ctx.fillStyle = `rgba(255, 123, 36, ${glow})`;
  ctx.fillRect(20, 40, width - 40, 42);
  // Fire licks.
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 3; i++) {
    const fx = 26 + i * 24 + Math.sin(time * 6 + i * 2) * 3;
    ctx.beginPath();
    ctx.ellipse(fx, 74, 6, 9 + Math.sin(time * 7 + i) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Knobs.
  ctx.fillStyle = '#c9ced6';
  for (let i = 0; i < 3; i++) { ellipse(ctx, 24 + i * 24, 20, 5, 5); }
  // A pie cooling on top, with steam.
  ctx.fillStyle = '#c98a4b';
  ellipse(ctx, width / 2, -4, 26, 7);
  ctx.fillStyle = '#8a5a28';
  ellipse(ctx, width / 2, -8, 20, 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 12, -14);
  ctx.quadraticCurveTo(width / 2 - 6, -26, width / 2 - 10, -34);
  ctx.moveTo(width / 2 + 10, -14);
  ctx.quadraticCurveTo(width / 2 + 16, -26, width / 2 + 12, -34);
  ctx.stroke();
  // Danger sign.
  ctx.fillStyle = '#e8c33c';
  ctx.fillRect(8, 96, 30, 16);
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 23, 108);
  ctx.restore();
}

/** A carving knife swinging from a branch hook. */
export function drawKnife(ctx, obstacle, time) {
  const pivotY = obstacle.pivotY;
  const px = obstacle.x + 15;
  const angle = Math.sin(time * obstacle.swingSpeed + obstacle.seed * 6) * 0.55;
  obstacle.angle = angle;
  ctx.save();
  ctx.translate(px, pivotY);
  // Branch the rope hangs from.
  ctx.strokeStyle = '#5e3d1e';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-70, -26); ctx.lineTo(70, -26); ctx.stroke();
  ctx.fillStyle = '#6d9b4a';
  ctx.beginPath(); ctx.ellipse(-52, -32, 16, 9, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(48, -34, 14, 8, 0.4, 0, Math.PI * 2); ctx.fill();
  // Rope and hook.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 0); ctx.stroke();
  ctx.rotate(angle);
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-5, 0, 10, 34);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(-5, 8, 10, 3);
  ctx.fillRect(-5, 20, 10, 3);
  // Blade: long, sharp, glinting.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-9, 34); ctx.lineTo(9, 34); ctx.lineTo(5, 128); ctx.lineTo(0, 142); ctx.lineTo(-5, 128);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.moveTo(-6, 40); ctx.lineTo(-2, 40); ctx.lineTo(-4, 118); ctx.lineTo(-7, 118);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawFence(ctx, x, y, width, height) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(2, 6, 8, height - 6);
  ctx.fillRect(width - 10, 6, 8, height - 6);
  ctx.fillStyle = '#9c6b32';
  ctx.fillRect(0, 10, width, 10);
  ctx.fillRect(0, 34, width, 10);
  ctx.fillStyle = '#b07a3e';
  ctx.beginPath();
  ctx.moveTo(2, 6); ctx.lineTo(6, 0); ctx.lineTo(10, 6);
  ctx.moveTo(width - 10, 6); ctx.lineTo(width - 6, 0); ctx.lineTo(width - 2, 6);
  ctx.fill();
  ctx.restore();
}

export function drawHay(ctx, x, y, width, height) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d8a93c';
  ellipse(ctx, width / 2, height / 2, width / 2, height / 2);
  ctx.strokeStyle = '#b08a2e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2, width / 2 - 6 - i * 3, height / 2 - 5 - i * 3, 0, 0.4, Math.PI - 0.4);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPumpkins(ctx, x, y, width, height) {
  ctx.save();
  ctx.translate(x, y);
  const pumpkin = (px, py, r) => {
    ctx.fillStyle = '#e8762a';
    ellipse(ctx, px, py, r, r * 0.85);
    ctx.strokeStyle = '#c25a14';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px, py, r * 0.45, r * 0.85, 0, -1.2, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(px, py, r * 0.45, r * 0.85, 0, Math.PI - 1.2, Math.PI + 1.2); ctx.stroke();
    ctx.fillStyle = '#4a7a2e';
    ctx.fillRect(px - 2, py - r * 0.95, 4, 8);
  };
  pumpkin(22, height - 18, 20);
  pumpkin(56, height - 16, 24);
  pumpkin(44, height - 44, 16);
  ctx.restore();
}

export function drawCorn(ctx, x, y, time, bob) {
  const by = y + Math.sin(time * 3 + bob) * 4;
  ctx.save();
  ctx.translate(x, by);
  ctx.fillStyle = '#7bc96f';
  ctx.beginPath();
  ctx.moveTo(16, 30); ctx.quadraticCurveTo(2, 18, 8, 2); ctx.lineTo(16, 12);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, 30); ctx.quadraticCurveTo(30, 18, 24, 2); ctx.lineTo(16, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(16, 16, 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a93c';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(16 + i * 5 - 1, 5, 2, 22);
  }
  ctx.restore();
}

export function drawFeather(ctx, x, y, time, bob) {
  const by = y + Math.sin(time * 2.4 + bob) * 5;
  ctx.save();
  ctx.translate(x + 16, by + 16);
  ctx.rotate(Math.sin(time * 1.8 + bob) * 0.25);
  ctx.fillStyle = PALETTE.feather;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 18); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(-3, -6, 2.5, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
