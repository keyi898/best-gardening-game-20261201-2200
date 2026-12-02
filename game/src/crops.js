// Crop growth rules: how a planted bed becomes a harvest.
// A crop only grows on a day when its soil holds enough moisture.
// In its favourite season it grows faster and sells for more; left dry
// for too many days it wilts and must be cleared.

import { DRY_DAYS_TO_WILT, MOISTURE_GROW_MIN, cropById } from './config.js';

export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_YOUNG = 2;
export const STAGE_MATURING = 3;
export const STAGE_READY = 4;
export const STAGE_WILTED = 5;

export function growthNeeded(crop, seasonId) {
  return crop.season === seasonId ? Math.max(2, crop.days - 1) : crop.days;
}

export function cropStage(bed, seasonId) {
  if (bed.cropId === null) return -1;
  if (bed.wilted) return STAGE_WILTED;
  const crop = cropById(bed.cropId);
  const need = growthNeeded(crop, seasonId);
  if (bed.growthDays >= need) return STAGE_READY;
  const ratio = bed.growthDays / need;
  if (ratio <= 0) return STAGE_SEED;
  if (ratio < 0.34) return STAGE_SPROUT;
  if (ratio < 0.67) return STAGE_YOUNG;
  return STAGE_MATURING;
}

export function isReadyToPick(bed, seasonId) {
  return cropStage(bed, seasonId) === STAGE_READY;
}

export function sellPriceToday(crop, seasonId) {
  return crop.season === seasonId ? Math.round(crop.sellPrice * 1.3) : crop.sellPrice;
}

export function seasonNote(crop, seasonId) {
  if (crop.season === seasonId) return 'in season: fast growth, +30% price';
  return `loves ${crop.season}`;
}

// One overnight step for one bed. Returns what happened so the day-end
// summary can say it plainly: 'grew', 'ready', 'thirsty', 'wilted', 'idle'.
export function growBedOvernight(bed, seasonId) {
  if (bed.cropId === null || bed.wilted) return 'idle';
  const crop = cropById(bed.cropId);
  const need = growthNeeded(crop, seasonId);
  const wasReady = bed.growthDays >= need;
  if (bed.moisture >= Math.min(MOISTURE_GROW_MIN, crop.water)) {
    bed.dryDays = 0;
    if (!wasReady) {
      bed.growthDays += 1;
      return bed.growthDays >= need ? 'ready' : 'grew';
    }
    return 'idle';
  }
  bed.dryDays += 1;
  if (bed.dryDays >= DRY_DAYS_TO_WILT) {
    bed.wilted = true;
    return 'wilted';
  }
  return 'thirsty';
}
