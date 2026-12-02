// The beds and their soil: Thistlebrook Garden's ground state.
// Soil moisture lives on each bed and carries between days, so watering
// today still matters tomorrow. Growth rules live in crops.js.

import { BED_COUNT, MOISTURE_MAX } from './config.js';

export function makeBed(index) {
  return {
    index,
    cropId: null,
    growthDays: 0,
    moisture: 35,
    dryDays: 0,
    wilted: false,
    justWatered: 0,
    justPlanted: 0,
    justPicked: 0,
  };
}

export function makeGarden() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) beds.push(makeBed(i));
  return { beds };
}

export function bedIsEmpty(bed) {
  return bed.cropId === null;
}

export function pourWater(bed, amount) {
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + amount);
  bed.justWatered = 1;
  if (!bed.wilted) bed.dryDays = 0;
  return bed.moisture;
}

export function plantInBed(bed, cropId) {
  bed.cropId = cropId;
  bed.growthDays = 0;
  bed.dryDays = 0;
  bed.wilted = false;
  bed.justPlanted = 1;
}

export function clearBed(bed) {
  bed.cropId = null;
  bed.growthDays = 0;
  bed.dryDays = 0;
  bed.wilted = false;
  bed.justPicked = 1;
}

export function drySoilOvernight(bed, amount) {
  bed.moisture = Math.max(0, bed.moisture - amount);
}

export function rainOnBed(bed, amount) {
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + amount);
}

export function tickBedTimers(bed, dt) {
  bed.justWatered = Math.max(0, bed.justWatered - dt * 1.4);
  bed.justPlanted = Math.max(0, bed.justPlanted - dt * 1.2);
  bed.justPicked = Math.max(0, bed.justPicked - dt * 1.6);
}
