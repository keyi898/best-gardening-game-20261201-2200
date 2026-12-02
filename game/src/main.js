// Thistlebrook Garden main loop: state, rules wiring, sound, and drawing.
// Plant, water, pick and sell through four seasons; reach the coin goal
// before the year ends. Screenshots stage fixed gardens via ?shot=.

import {
  BED_COLS, BED_ROWS, CROPS, GOAL_COINS, START_COINS, TOOLS, VIEW,
  WATER_PER_POUR, YEAR_DAYS, cropById, seasonOfDay,
} from './config.js';
import { clearBed, drySoilOvernight, makeGarden, plantInBed, pourWater, rainOnBed, tickBedTimers } from './garden.js';
import { growBedOvernight, isReadyToPick, sellPriceToday } from './crops.js';
import { cursorMoveFromKeys, makeInput } from './input.js';
import {
  bedAtPoint, burst, drawBackdrop, drawBed, drawParticles, drawRain,
  drawToolCursor, makeParticles, tickParticles,
} from './render.js';
import {
  drawCoinsAndGoal, drawDaySummary, drawEndDayButton, drawHelpOverlay,
  drawMessageBar, drawPausedOverlay, drawSeasonCalendar, drawSeedAndHarvestInventory,
  drawSelectedCropCard, drawTitleOverlay, drawToolBelt, drawYearEndOverlay,
  endDayRect, seedRowRect, toolButtonRect,
} from './hud.js';
import { stageShot } from './shots.js';
import { makeRng, rngChance } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const rng = makeRng(seed);
const input = makeInput(canvas, VIEW);
const particles = makeParticles();

const SCREEN_TITLE = 'title';
const SCREEN_PLAY = 'play';
const SCREEN_SUMMARY = 'summary';
const SCREEN_OVER = 'over';

function freshState() {
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
  }
  seeds['dawn-radish'] = 6;
  seeds['cloud-lettuce'] = 4;
  seeds['frost-pea'] = 2;
  return {
    garden: makeGarden(),
    dayOfYear: 1,
    coins: START_COINS,
    seeds,
    harvest,
    selectedSeed: 'dawn-radish',
    tool: 'plant',
    cursorBed: 0,
    screen: SCREEN_TITLE,
    paused: false,
    showHelp: false,
    soundOn: true,
    raining: false,
    summary: null,
    message: 'Welcome to Thistlebrook. Choose a seed, plant a bed, keep it watered.',
    won: false,
  };
}

let state = freshState();
const shotName = params.get('shot');
if (shotName) {
  stageShot(shotName, state);
  input.mouseX = 470;
  input.mouseY = 330;
}

let audio = null;
function beep(freq, seconds, type = 'sine', gain = 0.08) {
  if (!state.soundOn) return;
  try {
    if (!audio) audio = new window.AudioContext();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  } catch {
    audio = null;
  }
}

function say(text) {
  state.message = text;
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

function seasonId() {
  return seasonOfDay(state.dayOfYear).id;
}

function workBed(index) {
  const bed = state.garden.beds[index];
  const crop = cropById(state.selectedSeed);
  if (state.tool === 'plant') {
    if (bed.cropId !== null) return say('That bed is already planted. Pick Harvest or Clear first.');
    if ((state.seeds[state.selectedSeed] ?? 0) <= 0) return say(`No ${crop.name} seeds left. Press B to buy one for ${crop.seedCost} coins.`);
    state.seeds[state.selectedSeed] -= 1;
    plantInBed(bed, state.selectedSeed);
    burst(particles, 100 + (index % BED_COLS) * 194, 230 + Math.floor(index / BED_COLS) * 176, '#c9a86a', 8, rng);
    beep(520, 0.09, 'triangle');
    say(`Planted ${crop.name}. Keep the soil moist and it will be ready in about ${crop.days} watered days.`);
  } else if (state.tool === 'water') {
    pourWater(bed, WATER_PER_POUR);
    burst(particles, 100 + (index % BED_COLS) * 194, 220 + Math.floor(index / BED_COLS) * 176, '#5aa8e8', 12, rng);
    beep(340, 0.12, 'sine');
    say(bed.cropId ? `Watered the ${cropById(bed.cropId).name}. Soil is at ${bed.moisture}%.` : `Watered the empty bed. Soil is at ${bed.moisture}%.`);
  } else if (state.tool === 'harvest') {
    if (bed.cropId === null) return say('Nothing to pick in an empty bed.');
    if (!isReadyToPick(bed, seasonId())) return say('Not ready yet. Water it and give it more days.');
    const picked = cropById(bed.cropId);
    state.harvest[bed.cropId] = (state.harvest[bed.cropId] ?? 0) + 1;
    clearBed(bed);
    burst(particles, 100 + (index % BED_COLS) * 194, 220 + Math.floor(index / BED_COLS) * 176, picked.fruit, 14, rng);
    beep(760, 0.12, 'triangle');
    say(`Picked a ${picked.name}. Press S to sell the basket.`);
  } else if (state.tool === 'clear') {
    if (bed.cropId === null) return say('That bed is already empty.');
    const gone = cropById(bed.cropId).name;
    clearBed(bed);
    beep(220, 0.1, 'sawtooth', 0.04);
    say(`Cleared the ${gone}. The bed is ready for something new.`);
  }
}

function buySeed(count) {
  const crop = cropById(state.selectedSeed);
  let bought = 0;
  for (let i = 0; i < count; i += 1) {
    if (state.coins < crop.seedCost) break;
    state.coins -= crop.seedCost;
    state.seeds[crop.id] = (state.seeds[crop.id] ?? 0) + 1;
    bought += 1;
  }
  if (bought === 0) return say(`Not enough coins for ${crop.name} seeds (${crop.seedCost} each). Sell the basket with S.`);
  beep(620, 0.08, 'square', 0.05);
  say(`Bought ${bought} ${crop.name} seed${bought > 1 ? 's' : ''}. ${state.coins} coins left.`);
}

function sellBasket() {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] ?? 0;
    total += n * sellPriceToday(crop, seasonId());
    count += n;
    state.harvest[crop.id] = 0;
  }
  if (count === 0) return say('The basket is empty. Pick Ready crops first.');
  state.coins += total;
  beep(880, 0.15, 'triangle');
  say(`Sold ${count} crops for ${total} coins. You now have ${state.coins} of ${GOAL_COINS}.`);
}

function endDay() {
  const season = seasonOfDay(state.dayOfYear);
  state.raining = rngChance(rng, season.rain);
  let grew = 0;
  let ready = 0;
  let thirsty = 0;
  let wilted = 0;
  for (const bed of state.garden.beds) {
    if (state.raining) rainOnBed(bed, 30);
    const result = growBedOvernight(bed, season.id);
    if (result === 'grew') grew += 1;
    if (result === 'ready') ready += 1;
    if (result === 'thirsty') thirsty += 1;
    if (result === 'wilted') wilted += 1;
    drySoilOvernight(bed, season.dry);
  }
  const lines = [
    state.raining ? 'Rain fell overnight: every bed drank deeply.' : `A dry ${season.name} night: the sun took its share.`,
    `${grew + ready} crops grew${ready ? `, ${ready} now Ready to pick` : ''}.`,
  ];
  if (thirsty) lines.push(`${thirsty} crops went thirsty. Water them today.`);
  if (wilted) lines.push(`${wilted} crops wilted. Clear those beds and replant.`);
  lines.push(`Coins: ${state.coins} of ${GOAL_COINS}. Days left in the year: ${YEAR_DAYS - state.dayOfYear}.`);
  state.summary = { title: `${season.name} day ${((state.dayOfYear - 1) % 14) + 1} is done`, lines };
  if (state.dayOfYear >= YEAR_DAYS) {
    state.won = state.coins >= GOAL_COINS;
    state.screen = SCREEN_OVER;
    beep(state.won ? 990 : 240, 0.4, 'triangle');
    return;
  }
  state.dayOfYear += 1;
  state.screen = SCREEN_SUMMARY;
  beep(440, 0.15, 'sine');
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function handleClick() {
  const x = input.mouseX;
  const y = input.mouseY;
  if (state.screen === SCREEN_TITLE) {
    state.screen = SCREEN_PLAY;
    say('Spring day 1. Plant radishes first: they pay fast.');
    return;
  }
  if (state.screen === SCREEN_SUMMARY) {
    state.screen = SCREEN_PLAY;
    state.raining = false;
    say(`A new day in ${seasonOfDay(state.dayOfYear).name}. Check the dry beds.`);
    return;
  }
  if (state.screen === SCREEN_OVER) {
    state = freshState();
    state.screen = SCREEN_PLAY;
    say('A new year at Thistlebrook. Spring day 1.');
    return;
  }
  if (state.paused || state.showHelp) return;
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (pointInRect(x, y, toolButtonRect(i))) {
      state.tool = TOOLS[i].id;
      beep(500, 0.06, 'sine');
      say(`${TOOLS[i].name} in hand.`);
      return;
    }
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    if (pointInRect(x, y, seedRowRect(i))) {
      state.selectedSeed = CROPS[i].id;
      state.tool = 'plant';
      beep(560, 0.06, 'sine');
      say(`${CROPS[i].name} seeds chosen. Click an empty bed to plant.`);
      return;
    }
  }
  if (pointInRect(x, y, endDayRect())) {
    endDay();
    return;
  }
  const bedIndex = bedAtPoint(x, y);
  if (bedIndex >= 0) {
    state.cursorBed = bedIndex;
    workBed(bedIndex);
  }
}

function handleKeys() {
  if (input.wasPressed('m')) {
    state.soundOn = !state.soundOn;
    say(state.soundOn ? 'Sound on.' : 'Sound off.');
  }
  if (input.wasPressed('h')) state.showHelp = !state.showHelp;
  if (input.wasPressed('p') && state.screen === SCREEN_PLAY) state.paused = !state.paused;
  if (state.screen === SCREEN_TITLE && (input.wasPressed('enter') || input.wasPressed(' '))) {
    state.screen = SCREEN_PLAY;
    say('Spring day 1. Plant radishes first: they pay fast.');
    return;
  }
  if (state.screen === SCREEN_SUMMARY && (input.wasPressed('enter') || input.wasPressed(' '))) {
    state.screen = SCREEN_PLAY;
    state.raining = false;
    say(`A new day in ${seasonOfDay(state.dayOfYear).name}. Check the dry beds.`);
    return;
  }
  if (state.screen === SCREEN_OVER && input.wasPressed('r')) {
    state = freshState();
    state.screen = SCREEN_PLAY;
    say('A new year at Thistlebrook. Spring day 1.');
    return;
  }
  if (state.screen !== SCREEN_PLAY || state.paused || state.showHelp) return;
  for (const tool of TOOLS) {
    if (input.wasPressed(tool.key)) {
      state.tool = tool.id;
      say(`${tool.name} in hand.`);
    }
  }
  const move = cursorMoveFromKeys(input);
  if (move.dx !== 0 || move.dy !== 0) {
    const col = Math.min(BED_COLS - 1, Math.max(0, (state.cursorBed % BED_COLS) + move.dx));
    const row = Math.min(BED_ROWS - 1, Math.max(0, Math.floor(state.cursorBed / BED_COLS) + move.dy));
    state.cursorBed = row * BED_COLS + col;
  }
  if (input.wasPressed(' ')) workBed(state.cursorBed);
  if (input.wasPressed('b')) buySeed(input.keys.has('shift') ? 5 : 1);
  if (input.wasPressed('s')) sellBasket();
  if (input.wasPressed('n')) endDay();
  const seedKeys = ['q', 'e', 't', 'y', 'u', 'i', 'o', 'g'];
  seedKeys.forEach((key, i) => {
    if (input.wasPressed(key) && CROPS[i]) {
      state.selectedSeed = CROPS[i].id;
      say(`${CROPS[i].name} seeds chosen.`);
    }
  });
}

function draw() {
  const season = seasonOfDay(state.dayOfYear);
  drawBackdrop(ctx, season, state.dayOfYear);
  const hoverBed = bedAtPoint(input.mouseX, input.mouseY);
  for (const bed of state.garden.beds) {
    drawBed(ctx, bed, season.id, bed.index === hoverBed, bed.index === state.cursorBed);
  }
  drawParticles(ctx, particles);
  if (state.raining && state.screen === SCREEN_PLAY) drawRain(ctx, rng, 1);
  drawSeasonCalendar(ctx, state.dayOfYear);
  drawCoinsAndGoal(ctx, state.coins);
  drawToolBelt(ctx, state.tool);
  drawSeedAndHarvestInventory(ctx, state, season.id);
  drawSelectedCropCard(ctx, state, season.id);
  drawEndDayButton(ctx, 'End day — sleep (N)');
  drawMessageBar(ctx, state.message);
  if (state.screen === SCREEN_TITLE) drawTitleOverlay(ctx);
  if (state.screen === SCREEN_SUMMARY && state.summary) drawDaySummary(ctx, state.summary);
  if (state.screen === SCREEN_OVER) drawYearEndOverlay(ctx, state.won, state.coins);
  if (state.paused) drawPausedOverlay(ctx);
  if (state.showHelp) drawHelpOverlay(ctx);
  if (state.screen === SCREEN_PLAY && !state.paused && !state.showHelp) {
    drawToolCursor(ctx, state.tool, input.mouseX, input.mouseY, input.mouseDown && state.tool === 'water');
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  handleKeys();
  if (input.takeClick()) handleClick();
  if (!state.paused) {
    for (const bed of state.garden.beds) tickBedTimers(bed, dt);
    tickParticles(particles, dt);
  }
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
