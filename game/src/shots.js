// Deterministic screenshot staging for Thistlebrook Garden.
// ?shot=cover|sprouts|harvest|winter&seed=<n> builds a fixed garden by
// planting real crops and setting real growth and moisture, so each
// frame is the game itself at a different point of the year.

import { CROPS, DAYS_PER_SEASON } from './config.js';
import { plantInBed } from './garden.js';

function setBed(state, index, cropId, growthDays, moisture) {
  const bed = state.garden.beds[index];
  plantInBed(bed, cropId);
  bed.growthDays = growthDays;
  bed.moisture = moisture;
  bed.justPlanted = 0;
}

function stockInventory(state, seeds, harvest) {
  for (const crop of CROPS) {
    state.seeds[crop.id] = seeds[crop.id] ?? 0;
    state.harvest[crop.id] = harvest[crop.id] ?? 0;
  }
}

export function stageCoverGarden(state) {
  state.dayOfYear = DAYS_PER_SEASON + 8;
  state.coins = 284;
  state.tool = 'water';
  state.selectedSeed = 'star-tomato';
  state.cursorBed = 5;
  state.message = 'Summer day 8: tomatoes are ready, melons still climbing. Water the dry beds.';
  setBed(state, 0, 'star-tomato', 5, 72);
  setBed(state, 1, 'ember-pepper', 3, 55);
  setBed(state, 2, 'moon-melon', 4, 80);
  setBed(state, 3, 'dawn-radish', 0, 48);
  setBed(state, 4, 'cloud-lettuce', 2, 38);
  setBed(state, 5, 'star-tomato', 2, 22);
  setBed(state, 6, 'velvet-bean', 4, 64);
  setBed(state, 7, 'ember-pepper', 6, 70);
  setBed(state, 8, 'gold-squash', 1, 44);
  setBed(state, 9, 'moon-melon', 8, 76);
  setBed(state, 10, 'dawn-radish', 2, 30);
  state.garden.beds[11].moisture = 52;
  stockInventory(
    state,
    { 'dawn-radish': 6, 'cloud-lettuce': 4, 'star-tomato': 5, 'ember-pepper': 3, 'gold-squash': 2, 'velvet-bean': 4, 'frost-pea': 2, 'moon-melon': 2 },
    { 'star-tomato': 3, 'dawn-radish': 4, 'ember-pepper': 2 },
  );
  state.screen = 'play';
}

export function stageSproutsGarden(state) {
  state.dayOfYear = 5;
  state.coins = 52;
  state.tool = 'plant';
  state.selectedSeed = 'dawn-radish';
  state.cursorBed = 2;
  state.message = 'Spring day 5: first sprouts up. Radishes will pay for summer seeds.';
  setBed(state, 0, 'dawn-radish', 1, 68);
  setBed(state, 1, 'cloud-lettuce', 1, 62);
  setBed(state, 2, 'dawn-radish', 0, 55);
  setBed(state, 4, 'cloud-lettuce', 0, 58);
  setBed(state, 5, 'frost-pea', 1, 47);
  setBed(state, 8, 'dawn-radish', 2, 66);
  for (const i of [3, 6, 7, 9, 10, 11]) state.garden.beds[i].moisture = 40 + i;
  stockInventory(
    state,
    { 'dawn-radish': 8, 'cloud-lettuce': 6, 'star-tomato': 2, 'frost-pea': 3 },
    {},
  );
  state.screen = 'play';
}

export function stageHarvestGarden(state) {
  state.dayOfYear = DAYS_PER_SEASON * 2 + 11;
  state.coins = 438;
  state.tool = 'harvest';
  state.selectedSeed = 'gold-squash';
  state.cursorBed = 0;
  state.message = 'Autumn day 11: squash and beans are ready. Pick them, then sell with S.';
  setBed(state, 0, 'gold-squash', 7, 66);
  setBed(state, 1, 'velvet-bean', 4, 60);
  setBed(state, 2, 'gold-squash', 7, 58);
  setBed(state, 3, 'ember-pepper', 3, 42);
  setBed(state, 4, 'velvet-bean', 2, 52);
  setBed(state, 5, 'gold-squash', 5, 70);
  setBed(state, 6, 'star-tomato', 5, 63);
  setBed(state, 7, 'velvet-bean', 4, 57);
  setBed(state, 8, 'dawn-radish', 2, 36);
  setBed(state, 9, 'gold-squash', 3, 61);
  setBed(state, 10, 'frost-pea', 1, 49);
  state.garden.beds[11].moisture = 33;
  stockInventory(
    state,
    { 'gold-squash': 3, 'velvet-bean': 5, 'frost-pea': 6, 'dawn-radish': 2 },
    { 'gold-squash': 2, 'velvet-bean': 3, 'star-tomato': 2 },
  );
  state.screen = 'play';
}

export function stageWinterGarden(state) {
  state.dayOfYear = DAYS_PER_SEASON * 3 + 9;
  state.coins = 561;
  state.tool = 'water';
  state.selectedSeed = 'frost-pea';
  state.cursorBed = 1;
  state.message = 'Winter day 9: frost peas love the cold. 39 coins to go.';
  setBed(state, 0, 'frost-pea', 4, 58);
  setBed(state, 1, 'frost-pea', 2, 34);
  setBed(state, 2, 'frost-pea', 4, 62);
  setBed(state, 3, 'velvet-bean', 3, 45);
  setBed(state, 5, 'frost-pea', 1, 51);
  setBed(state, 6, 'dawn-radish', 2, 40);
  setBed(state, 7, 'frost-pea', 3, 55);
  setBed(state, 9, 'gold-squash', 6, 48);
  for (const i of [4, 8, 10, 11]) state.garden.beds[i].moisture = 30 + i;
  stockInventory(
    state,
    { 'frost-pea': 4, 'dawn-radish': 3, 'velvet-bean': 1 },
    { 'frost-pea': 5, 'gold-squash': 1 },
  );
  state.screen = 'play';
}

export function stageShot(name, state) {
  if (name === 'cover') stageCoverGarden(state);
  else if (name === 'sprouts') stageSproutsGarden(state);
  else if (name === 'harvest') stageHarvestGarden(state);
  else if (name === 'winter') stageWinterGarden(state);
  else stageCoverGarden(state);
  return state;
}
