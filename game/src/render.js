// Canvas drawing for Thistlebrook Garden: sky, beds, plants at every
// growth stage, the watering can in hand, and small particle feedback.
// All shapes are drawn with paths; there are no image files to load.

import { BED_COLS, VIEW, cropById } from './config.js';
import { STAGE_MATURING, STAGE_READY, STAGE_SEED, STAGE_SPROUT, STAGE_WILTED, STAGE_YOUNG, cropStage } from './crops.js';

export const LAYOUT = {
  bedX: 36,
  bedY: 150,
  bedW: 176,
  bedH: 158,
  bedGap: 18,
};

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: LAYOUT.bedX + col * (LAYOUT.bedW + LAYOUT.bedGap),
    y: LAYOUT.bedY + row * (LAYOUT.bedH + LAYOUT.bedGap),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}

export function bedAtPoint(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, season, dayOfYear) {
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(1180, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[220, 52, 1], [520, 40, 0.8], [860, 58, 1.1]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
    ctx.arc(cx + 24 * s, cy + 4 * s, 17 * s, 0, Math.PI * 2);
    ctx.arc(cx - 24 * s, cy + 5 * s, 15 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 118, VIEW.width, VIEW.height - 118);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < VIEW.width; x += 46) ctx.fillRect(x, 118, 2, VIEW.height - 118);
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(0, 118, VIEW.width, 10);
  }
  ctx.fillStyle = 'rgba(46,74,40,0.9)';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Thistlebrook Garden — day ${dayOfYear}`, 36, 138);
}

function soilColour(moisture) {
  if (moisture >= 65) return '#4a3220';
  if (moisture >= 40) return '#66452a';
  if (moisture >= 20) return '#8a6540';
  return '#a8825a';
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.55, size, 0);
  ctx.quadraticCurveTo(size * 0.7, size * 0.55, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlant(ctx, bed, rect, seasonId) {
  const crop = cropById(bed.cropId);
  if (!crop) return;
  const stage = cropStage(bed, seasonId);
  const spots = [
    [0.28, 0.62], [0.5, 0.5], [0.72, 0.62], [0.39, 0.74], [0.61, 0.74],
  ];
  for (const [fx, fy] of spots) {
    const x = rect.x + rect.w * fx;
    const y = rect.y + rect.h * fy;
    if (stage === STAGE_SEED) {
      ctx.fillStyle = '#e8d9b0';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 3.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === STAGE_WILTED) {
      ctx.strokeStyle = '#9a8a5a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 8, y - 16, x + 14, y - 6);
      ctx.stroke();
      drawLeaf(ctx, x + 12, y - 8, 10, 0.9, '#b0a06a');
    } else if (stage === STAGE_SPROUT) {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 12);
      ctx.stroke();
      drawLeaf(ctx, x, y - 12, 11, -0.5, crop.leaf);
      drawLeaf(ctx, x, y - 12, 11, 2.6, crop.leaf);
    } else {
      const tall = stage === STAGE_YOUNG ? 22 : stage === STAGE_MATURING ? 34 : 40;
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 3, y - tall * 0.6, x, y - tall);
      ctx.stroke();
      drawLeaf(ctx, x, y - tall * 0.55, 15, -0.4, crop.leaf);
      drawLeaf(ctx, x, y - tall * 0.75, 14, 2.8, crop.leaf);
      drawLeaf(ctx, x, y - tall, 13, -0.2, crop.leaf);
      if (stage === STAGE_MATURING) drawFruit(ctx, x + 7, y - tall * 0.7, 5, crop.fruit);
      if (stage === STAGE_READY) {
        drawFruit(ctx, x - 8, y - tall * 0.6, 8, crop.fruit);
        drawFruit(ctx, x + 8, y - tall * 0.8, 8, crop.fruit);
        drawFruit(ctx, x, y - tall * 0.4, 7, crop.fruit);
      }
    }
  }
}

export function drawBed(ctx, bed, seasonId, highlighted, cursorBed) {
  const rect = bedRect(bed.index);
  ctx.fillStyle = '#7a5a38';
  roundRect(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 12);
  ctx.fill();
  ctx.fillStyle = soilColour(bed.moisture);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = rect.y + 30 + row * 32;
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, y);
    ctx.lineTo(rect.x + rect.w - 10, y);
    ctx.stroke();
  }
  drawPlant(ctx, bed, rect, seasonId);
  if (bed.justWatered > 0) {
    ctx.fillStyle = `rgba(90,170,240,${0.35 * bed.justWatered})`;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
    ctx.fill();
  }
  const stage = cropStage(bed, seasonId);
  ctx.fillStyle = 'rgba(24,36,20,0.82)';
  roundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  const shortStage = ['Seed', 'Sprout', 'Young', 'Maturing', 'Ready', 'Wilted'][stage];
  const label = bed.cropId === null ? 'Empty bed' : `${cropById(bed.cropId).name} · ${shortStage}`;
  ctx.fillText(label, rect.x + 12, rect.y + 21);
  ctx.fillStyle = '#2c4a72';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 16, rect.w - 16, 7);
  ctx.fillStyle = '#5aa8e8';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 16, ((rect.w - 16) * bed.moisture) / 100, 7);
  if (stage === STAGE_READY) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('READY', rect.x + rect.w - 58, rect.y + 44);
  }
  if (highlighted) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 7, rect.y - 7, rect.w + 14, rect.h + 14, 13);
    ctx.stroke();
  }
  if (cursorBed) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    roundRect(ctx, rect.x - 11, rect.y - 11, rect.w + 22, rect.h + 22, 15);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawWateringCan(ctx, x, y, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.5 : -0.12);
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, -16, -12, 32, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#2c5f94';
  ctx.fillRect(-16, -12, 32, 7);
  ctx.strokeStyle = '#2c5f94';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -14, 13, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#3f7fbf';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-30, -14);
  ctx.stroke();
  ctx.fillStyle = '#2c5f94';
  ctx.beginPath();
  ctx.ellipse(-33, -15, 7, 5, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (pouring) {
    ctx.strokeStyle = 'rgba(90,170,240,0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-34 + i * 3, -12);
      ctx.lineTo(-40 + i * 5, 14);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawToolCursor(ctx, toolId, x, y, pouring) {
  if (toolId === 'water') {
    drawWateringCan(ctx, x + 18, y - 6, pouring);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  if (toolId === 'plant') {
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    drawLeaf(ctx, 2, -4, 12, -0.4, '#4da34d');
  } else if (toolId === 'harvest') {
    ctx.strokeStyle = '#8a6540';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0.4, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#c9ced6';
    ctx.fillRect(7, -14, 4, 14);
  } else {
    ctx.strokeStyle = '#c4652a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, 8);
    ctx.moveTo(8, -8);
    ctx.lineTo(-8, 8);
    ctx.stroke();
  }
  ctx.restore();
}

export function makeParticles() {
  return { list: [] };
}

export function burst(particles, x, y, colour, count, next) {
  for (let i = 0; i < count; i += 1) {
    particles.list.push({
      x, y,
      vx: (next() - 0.5) * 130,
      vy: -40 - next() * 110,
      life: 0.7,
      colour,
    });
  }
}

export function tickParticles(particles, dt) {
  for (const p of particles.list) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  particles.list = particles.list.filter((p) => p.life > 0);
}

export function drawParticles(ctx, particles) {
  for (const p of particles.list) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    ctx.fillStyle = p.colour;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
}

export function drawRain(ctx, next, strength) {
  ctx.strokeStyle = 'rgba(70,130,200,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < Math.floor(70 * strength); i += 1) {
    const x = next() * VIEW.width;
    const y = 120 + next() * (VIEW.height - 140);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
    ctx.stroke();
  }
}
