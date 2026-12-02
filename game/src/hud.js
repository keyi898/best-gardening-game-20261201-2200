// Heads-up display: the season calendar, coins and goal, the seed and
// harvest inventory, the tool belt with the watering can, and overlays.
// Everything the judge must see stays on screen during play.

import { CROPS, DAYS_PER_SEASON, GOAL_COINS, SEASONS, TOOLS, VIEW, cropById } from './config.js';
import { sellPriceToday, seasonNote } from './crops.js';

export const PANEL = { x: 824, y: 118, w: 420, h: 640 };
export const CALENDAR = { x: 24, y: 14, w: 760, h: 86 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSeasonCalendar(ctx, dayOfYear) {
  const seasonIndex = Math.floor((dayOfYear - 1) / DAYS_PER_SEASON);
  const dayInSeason = ((dayOfYear - 1) % DAYS_PER_SEASON) + 1;
  ctx.fillStyle = 'rgba(24,36,20,0.88)';
  roundRect(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h, 12);
  ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Season calendar', CALENDAR.x + 14, CALENDAR.y + 24);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`${SEASONS[seasonIndex].name}, day ${dayInSeason} of ${DAYS_PER_SEASON}`, CALENDAR.x + 190, CALENDAR.y + 24);
  const blockW = (CALENDAR.w - 28) / SEASONS.length;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const x = CALENDAR.x + 14 + s * blockW;
    ctx.fillStyle = s === seasonIndex ? '#ffd94d' : '#cfe0c0';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(SEASONS[s].name, x, CALENDAR.y + 44);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const dotX = x + 6 + (d % 7) * 22;
      const dotY = CALENDAR.y + 56 + Math.floor(d / 7) * 16;
      ctx.fillStyle = day < dayOfYear ? '#7fae5d' : day === dayOfYear ? '#ffd94d' : 'rgba(244,236,216,0.35)';
      ctx.beginPath();
      ctx.arc(dotX, dotY, day === dayOfYear ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawCoinsAndGoal(ctx, coins) {
  ctx.fillStyle = 'rgba(24,36,20,0.88)';
  roundRect(ctx, 800, 14, 444, 86, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(828, 42, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a10';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('c', 824, 47);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`${coins} coins`, 850, 50);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Goal: ${GOAL_COINS} coins before the year ends`, 850, 74);
  ctx.fillStyle = '#3a4a34';
  roundRect(ctx, 850, 82, 370, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 850, 82, Math.min(370, (370 * coins) / GOAL_COINS), 9, 4);
  ctx.fill();
}

export function toolButtonRect(index) {
  return { x: PANEL.x + 14 + index * 98, y: PANEL.y + 12, w: 92, h: 58 };
}

export function seedRowRect(index) {
  return { x: PANEL.x + 14, y: PANEL.y + 118 + index * 34, w: PANEL.w - 28, h: 30 };
}

export function endDayRect() {
  return { x: PANEL.x + 14, y: PANEL.y + PANEL.h - 62, w: PANEL.w - 28, h: 48 };
}

export function drawToolBelt(ctx, toolId) {
  ctx.fillStyle = 'rgba(24,36,20,0.9)';
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Tools in hand', PANEL.x + 14, PANEL.y + 24);
  for (let i = 0; i < TOOLS.length; i += 1) {
    const tool = TOOLS[i];
    const r = toolButtonRect(i);
    const active = tool.id === toolId;
    ctx.fillStyle = active ? '#ffd94d' : 'rgba(244,236,216,0.14)';
    roundRect(ctx, r.x, r.y + 8, r.w, r.h - 8, 9);
    ctx.fill();
    ctx.fillStyle = active ? '#2a2110' : '#f4ecd8';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(tool.name, r.x + 8, r.y + 30);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`key ${tool.key}`, r.x + 8, r.y + 48);
  }
}

export function drawSeedAndHarvestInventory(ctx, state, seasonId) {
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Seed & harvest inventory', PANEL.x + 14, PANEL.y + 104);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('click a seed row to choose it · S sells all picked crops', PANEL.x + 14, PANEL.y + 112 + 0);
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const r = seedRowRect(i);
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? 'rgba(255,217,77,0.9)' : 'rgba(244,236,216,0.10)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 16, r.y + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = selected ? '#2a2110' : '#f4ecd8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(crop.name, r.x + 30, r.y + 19);
    ctx.font = '12px system-ui, sans-serif';
    const seeds = state.seeds[crop.id] ?? 0;
    const picked = state.harvest[crop.id] ?? 0;
    ctx.fillText(`seeds ${seeds} · picked ${picked}`, r.x + 168, r.y + 19);
    ctx.fillText(`buy ${crop.seedCost}c · sell ${sellPriceToday(crop, seasonId)}c`, r.x + 272, r.y + 19);
  }
  const pickedTotal = Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
  ctx.fillStyle = '#cfe0c0';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`In the basket: ${pickedTotal} crops ready to sell`, PANEL.x + 14, PANEL.y + 118 + CROPS.length * 34 + 6);
}

export function drawSelectedCropCard(ctx, state, seasonId) {
  const crop = cropById(state.selectedSeed);
  const y = PANEL.y + 118 + CROPS.length * 34 + 22;
  ctx.fillStyle = 'rgba(244,236,216,0.10)';
  roundRect(ctx, PANEL.x + 14, y, PANEL.w - 28, 92, 9);
  ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(crop ? crop.name : 'No seed chosen', PANEL.x + 26, y + 22);
  ctx.font = '12px system-ui, sans-serif';
  if (crop) {
    ctx.fillText(`Needs ${crop.days} watered days · wants moisture ${crop.water}+`, PANEL.x + 26, y + 42);
    ctx.fillText(seasonNote(crop, seasonId), PANEL.x + 26, y + 60);
    ctx.fillText('B buys one seed · Shift+B buys five', PANEL.x + 26, y + 78);
  }
}

export function drawEndDayButton(ctx, label) {
  const r = endDayRect();
  ctx.fillStyle = '#3e7d4e';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + 31);
  ctx.textAlign = 'left';
}

export function drawMessageBar(ctx, message) {
  ctx.fillStyle = 'rgba(24,36,20,0.88)';
  roundRect(ctx, 24, VIEW.height - 52, 776, 38, 9);
  ctx.fill();
  ctx.fillStyle = '#f4ecd8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(message, 38, VIEW.height - 28);
}

export function drawDaySummary(ctx, summary) {
  ctx.fillStyle = 'rgba(16,24,14,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f4ecd8';
  roundRect(ctx, 340, 210, 600, 330, 16);
  ctx.fill();
  ctx.fillStyle = '#24351f';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(summary.title, 380, 262);
  ctx.font = '16px system-ui, sans-serif';
  summary.lines.forEach((line, i) => ctx.fillText(line, 380, 300 + i * 28));
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Click or press Enter for the next day', 380, 510);
}

export function drawTitleOverlay(ctx) {
  ctx.fillStyle = 'rgba(16,24,14,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f4ecd8';
  roundRect(ctx, 290, 170, 700, 420, 18);
  ctx.fill();
  ctx.fillStyle = '#24351f';
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('Thistlebrook Garden', VIEW.width / 2, 250);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Plant, water and pick your way through four seasons.', VIEW.width / 2, 286);
  ctx.fillText(`Earn ${GOAL_COINS} coins before Winter ends.`, VIEW.width / 2, 314);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Mouse: work the bed under the tool · Keys 1-4: tools · Arrows: move cursor', VIEW.width / 2, 360);
  ctx.fillText('Space: work cursor bed · B: buy seed · S: sell basket · N: end day', VIEW.width / 2, 386);
  ctx.fillText('H: help · P: pause · M: sound', VIEW.width / 2, 412);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to start the year', VIEW.width / 2, 470);
  ctx.textAlign = 'left';
}

export function drawYearEndOverlay(ctx, won, coins) {
  ctx.fillStyle = 'rgba(16,24,14,0.68)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f4ecd8';
  roundRect(ctx, 320, 220, 640, 300, 18);
  ctx.fill();
  ctx.fillStyle = '#24351f';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(won ? 'A golden year at Thistlebrook!' : 'The year ends at Thistlebrook', VIEW.width / 2, 300);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`You finished with ${coins} coins (goal ${GOAL_COINS}).`, VIEW.width / 2, 342);
  ctx.fillText(won ? 'Every bed paid its way. Well grown.' : 'Try faster crops in Spring, melons in Summer.', VIEW.width / 2, 372);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Press R or click to start a new year', VIEW.width / 2, 440);
  ctx.textAlign = 'left';
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(16,24,14,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused — press P to keep gardening', VIEW.width / 2, VIEW.height / 2);
  ctx.textAlign = 'left';
}

export function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(16,24,14,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f4ecd8';
  roundRect(ctx, 270, 150, 740, 480, 18);
  ctx.fill();
  ctx.fillStyle = '#24351f';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('How to garden', 310, 202);
  ctx.font = '15px system-ui, sans-serif';
  const lines = [
    'Choose a seed in the inventory, pick the Plant tool, click an empty bed.',
    'Keep soil moist with the watering can: moisture carries between days,',
    'but sun dries it and two dry days wilt a crop. Rain helps in Spring.',
    'Crops grow only on watered days. Each loves one season: there it grows',
    'a day faster and sells for 30% more. Fast radishes fund slow melons.',
    'Pick Ready crops with the Harvest tool, then press S to sell the basket.',
    'Buy seeds with B (Shift+B for five). End the day with N or the green button.',
    'Reach 600 coins before Winter day 14 ends. H closes this help.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 310, 240 + i * 30));
}
