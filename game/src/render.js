// Everything painted on the canvas: the scrolling farm, the HUD, and the
// title / pause / end screens. Buttons are drawn here and their rectangles
// are shared with main.js for mouse clicks.

import { FIELD, PALETTE, FONT, ESCAPE_DISTANCE_M } from './config.js';
import { drawTurkey, drawFarmer, drawOven, drawKnife, drawFence, drawHay, drawPumpkins, drawCorn, drawFeather } from './art.js';

export function skyGradient(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.65, stage.sky);
  g.addColorStop(1, '#f7c873');
  return g;
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * scale, y + 4 * scale, 30 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 32 * scale, y + 5 * scale, 26 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a63d2f';
  ctx.fillRect(-70, -90, 140, 90);
  ctx.fillStyle = '#7a2a20';
  ctx.beginPath();
  ctx.moveTo(-80, -90); ctx.lineTo(0, -140); ctx.lineTo(80, -90);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(-16, -58, 32, 58);
  ctx.strokeStyle = '#7a2a20';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -58); ctx.lineTo(16, 0);
  ctx.moveTo(16, -58); ctx.lineTo(-16, 0);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(-52, -78, 22, 22);
  ctx.fillRect(30, -78, 22, 22);
  ctx.restore();
}

function drawTree(ctx, x, y, scale, autumn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(-6, -52, 12, 52);
  const colors = autumn ? ['#d2691e', '#e8a33c', '#a63d2f'] : ['#5e8a3c', '#6d9b4a'];
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse((i - 1) * 14, -66 - i * 8, 30 - i * 4, 24 - i * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

export function drawBackground(ctx, stage, scrollX, time) {
  ctx.fillStyle = skyGradient(ctx, stage);
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  // Sun.
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(1080, 108, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(1080, 108, 62, 0, Math.PI * 2);
  ctx.fill();
  // Clouds, slow parallax.
  drawCloud(ctx, 200 - (scrollX * 0.08 % 1400), 90, 1, 0.9);
  drawCloud(ctx, 700 - (scrollX * 0.12 % 1400), 150, 0.7, 0.7);
  drawCloud(ctx, 1150 - (scrollX * 0.06 % 1400), 70, 1.2, 0.8);
  // Far hills.
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= FIELD.width; x += 80) {
    const wx = x + scrollX * 0.25;
    ctx.lineTo(x, 470 - Math.sin(wx * 0.004) * 46 - 20);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.lineTo(0, FIELD.groundY);
  ctx.closePath(); ctx.fill();
  // Barn and trees on the far layer.
  const barnX = 420 - (scrollX * 0.25 % 2600);
  drawBarn(ctx, barnX, 470, 1);
  drawTree(ctx, 150 - (scrollX * 0.3 % 1600), 480, 1.1, true);
  drawTree(ctx, 980 - (scrollX * 0.3 % 1600), 470, 0.9, true);
  // Near hills.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  for (let x = 0; x <= FIELD.width; x += 64) {
    const wx = x + scrollX * 0.5;
    ctx.lineTo(x, 540 - Math.sin(wx * 0.006 + 2) * 26 - 12);
  }
  ctx.lineTo(FIELD.width, FIELD.groundY);
  ctx.lineTo(0, FIELD.groundY);
  ctx.closePath(); ctx.fill();
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
  // Dirt clods scrolling with the world.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 24; i++) {
    const wx = i * 173 + 40;
    const sx = ((wx - scrollX) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(sx, FIELD.groundY + 34 + (i % 3) * 22, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts at the ground line.
  ctx.strokeStyle = '#5e8a3c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const wx = i * 97 + 20;
    const sx = ((wx - scrollX) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(sx, FIELD.groundY + 2);
    ctx.lineTo(sx - 4, FIELD.groundY - 10);
    ctx.moveTo(sx + 3, FIELD.groundY + 2);
    ctx.lineTo(sx + 6, FIELD.groundY - 12);
    ctx.stroke();
  }
}

function drawObstacle(ctx, obstacle, time) {
  const sx = obstacle.x;
  if (obstacle.kind === 'oven') drawOven(ctx, sx, obstacle.y, obstacle.width, obstacle.height, time);
  else if (obstacle.kind === 'knife') drawKnife(ctx, obstacle, time);
  else if (obstacle.kind === 'fence') drawFence(ctx, sx, obstacle.y, obstacle.width, obstacle.height);
  else if (obstacle.kind === 'hay') drawHay(ctx, sx, obstacle.y, obstacle.width, obstacle.height);
  else if (obstacle.kind === 'pumpkin') drawPumpkins(ctx, sx, obstacle.y, obstacle.width, obstacle.height);
}

function drawDecoration(ctx, deco, time) {
  const x = deco.x;
  const y = FIELD.groundY;
  if (deco.kind === 'pumpkin') {
    ctx.fillStyle = '#e8762a';
    ctx.beginPath(); ctx.ellipse(x, y - 12, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a7a2e';
    ctx.fillRect(x - 2, y - 28, 4, 7);
  } else if (deco.kind === 'fencepost') {
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(x - 4, y - 34, 8, 34);
    ctx.fillStyle = '#9c6b32';
    ctx.fillRect(x - 8, y - 34, 16, 5);
  } else if (deco.kind === 'flower') {
    ctx.strokeStyle = '#4a7a2e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 18); ctx.stroke();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.ellipse(x, y - 22, 6, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (deco.kind === 'mushroom') {
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(x - 3, y - 12, 6, 12);
    ctx.fillStyle = '#c65d4a';
    ctx.beginPath(); ctx.ellipse(x, y - 12, 11, 7, 0, Math.PI, 0); ctx.fill();
  } else {
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath(); ctx.ellipse(x, y - 4, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 8, y - 7, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawWorld(ctx, world, turkey, farmerX, time) {
  const scrollX = world.scrollX;
  for (const deco of world.decorations) {
    drawDecoration(ctx, { ...deco, x: deco.x - scrollX }, time);
  }
  for (const pickup of world.pickups) {
    const px = pickup.x - scrollX;
    if (pickup.kind === 'corn') drawCorn(ctx, px, pickup.y, time, pickup.bob);
    else drawFeather(ctx, px, pickup.y, time, pickup.bob);
  }
  for (const obstacle of world.obstacles) {
    drawObstacle(ctx, { ...obstacle, x: obstacle.x - scrollX }, time);
  }
  // The forest gate at the escape line.
  const gateX = ESCAPE_DISTANCE_M * 42 - scrollX;
  if (gateX > -200 && gateX < FIELD.width + 200) {
    ctx.save();
    ctx.translate(gateX, FIELD.groundY);
    ctx.fillStyle = '#4a7a2e';
    ctx.fillRect(-8, -190, 14, 190);
    ctx.fillRect(120, -190, 14, 190);
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(-8, -190, 142, 16);
    ctx.fillStyle = '#7bc96f';
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('🌲 FOREST GATE 🌲', 60, -206);
    ctx.restore();
  }
  drawFarmer(ctx, farmerX, FIELD.groundY - 130, 84, 130, time * 11, true);
  const blink = Math.floor(time * 12) % 2 === 0;
  drawTurkey(ctx, turkey.x, turkey.y, turkey.width, turkey.height, turkey.runPhase, turkey.sliding, turkey.invulnerable > 0, blink);
}

// ---- HUD ----

function heart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e5534b' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, state) {
  const { score, distanceM, lives, dashCharges, threat, stage } = state;
  // Top panel.
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(14, 12, 330, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`SCORE  ${String(score).padStart(5, '0')}`, 28, 44);
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(`DISTANCE  ${Math.floor(distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 28, 72);
  // Distance progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(28, 82, 300, 8);
  ctx.fillStyle = PALETTE.safe;
  ctx.fillRect(28, 82, 300 * Math.min(1, distanceM / ESCAPE_DISTANCE_M), 8);
  // Stage badge, top centre.
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(FIELD.width / 2 - 110, 12, 220, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, FIELD.width / 2, 40);
  // Lives + dash, top right.
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(FIELD.width - 244, 12, 230, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', FIELD.width - 228, 38);
  for (let i = 0; i < 3; i++) heart(ctx, FIELD.width - 176 + i * 30, 34, i < lives);
  ctx.fillText('DASH', FIELD.width - 228, 76);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < dashCharges ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(FIELD.width - 172 + i * 30, 72, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Farmer threat bar, bottom left: how close Jed is.
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(14, FIELD.height - 58, 300, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb3a7';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('🧑‍🌾 FARMER JED', 26, FIELD.height - 30);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(150, FIELD.height - 44, 148, 12);
  ctx.fillStyle = threat > 65 ? PALETTE.danger : '#f2a541';
  ctx.fillRect(150, FIELD.height - 44, 148 * Math.min(1, threat / 100), 12);
  if (threat > 65) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('HE IS CLOSE!', 302, FIELD.height - 62);
    ctx.textAlign = 'left';
  }
}

// ---- Screens ----

export function buttonRects(screen) {
  if (screen === 'title') {
    return [{ id: 'start', x: FIELD.width / 2 - 130, y: 512, width: 260, height: 62, label: '▶  START THE ESCAPE' }];
  }
  if (screen === 'caught' || screen === 'escaped') {
    return [
      { id: 'restart', x: FIELD.width / 2 - 130, y: 512, width: 260, height: 62, label: '↻  RUN AGAIN' },
      { id: 'menu', x: FIELD.width / 2 - 130, y: 586, width: 260, height: 44, label: 'TITLE SCREEN' },
    ];
  }
  return [];
}

export function drawButton(ctx, rect, primary) {
  ctx.save();
  ctx.fillStyle = primary ? '#e8762a' : 'rgba(43,29,18,0.85)';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, 12);
  ctx.fill();
  ctx.strokeStyle = primary ? '#ffd166' : 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff8ec';
  ctx.font = `bold ${primary ? 22 : 17}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(rect.label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 7);
  ctx.restore();
}

function drawPanel(ctx, x, y, width, height) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawTitle(ctx, best, time) {
  // Big hero turkey on a hay bale, farmer peeking from the barn side.
  drawTurkey(ctx, 150, 470, 150, 172, time * 6, false, false, false);
  drawFarmer(ctx, 1060, FIELD.groundY - 130, 84, 130, time * 9, true);
  drawPanel(ctx, 330, 74, 620, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('GOBBLE DASH', 640, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('🦃  The Great Turkey Escape  🦃', 640, 196);
  ctx.font = `18px ${FONT}`;
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Thanksgiving is coming. Farmer Jed has the oven hot', 640, 238);
  ctx.fillText('and the carving knife out. Run 1500 m to the forest gate!', 640, 266);
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillStyle = '#fff8ec';
  ctx.fillText('SPACE / CLICK — jump      ↓ / S — slide      SHIFT / RIGHT-CLICK — dash', 640, 312);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Dodge fences, hay bales and pumpkins. Jump the oven. Slide under the knife.', 640, 342);
  if (best > 0) {
    ctx.fillStyle = '#fff8ec';
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(`BEST SCORE: ${best}`, 640, 420);
  }
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = 'rgba(255,248,236,0.75)';
  ctx.fillText('Press ENTER or click START  •  M mute  •  P pause', 640, 452);
  for (const b of buttonRects('title')) drawButton(ctx, b, true);
}

export function drawEnd(ctx, result, time, farmerScreenX) {
  const caught = result === 'caught';
  ctx.fillStyle = caught ? 'rgba(30, 8, 8, 0.55)' : 'rgba(8, 30, 12, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // The farmer and the turkey stay where the run left them, behind the panel;
  // only their shouts are added here.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  if (caught) {
    ctx.fillText('“GOTCHA, DINNER!”', farmerScreenX + 42, 360);
  } else {
    ctx.fillStyle = '#7bc96f';
    ctx.fillText('“FREE AT LAST!”', 332, 452);
    // Falling autumn leaves.
    ctx.fillStyle = '#e8a33c';
    for (let i = 0; i < 14; i++) {
      const lx = (i * 97 + time * 40) % FIELD.width;
      const ly = (i * 53 + time * 90) % 500;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 4, Math.sin(time * 3 + i) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawPanel(ctx, 420, 96, 640, 330);
  ctx.textAlign = 'center';
  ctx.fillStyle = caught ? '#ff8a7a' : '#7bc96f';
  ctx.font = `bold 58px ${FONT}`;
  ctx.fillText(caught ? 'CAUGHT!' : 'ESCAPED!', 740, 180);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(caught
    ? 'Farmer Jed caught up — Thanksgiving dinner it is…'
    : 'You made it to the forest gate. No dinner today!', 740, 222);
  return { caught };
}

export function drawEndStats(ctx, score, distanceM, best, isNewBest) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(`SCORE  ${score}`, 740, 290);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`Distance run: ${Math.floor(distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 740, 326);
  ctx.fillText(`Best score: ${best}`, 740, 356);
  if (isNewBest) {
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('★ NEW BEST SCORE! ★', 740, 392);
  }
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 48px ${FONT}`;
  ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2 - 10);
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Press P to keep running', FIELD.width / 2, FIELD.height / 2 + 30);
}
