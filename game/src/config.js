// Thistlebrook Garden tuning: the year, the beds, and the crop table.
// Every crop pays off on its own schedule and favours one season, so the
// player always chooses between planting now and planting what the
// season rewards.

export const VIEW = { width: 1280, height: 800 };

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;

export const DAYS_PER_SEASON = 14;
export const SEASONS = [
  { id: 'spring', name: 'Spring', rain: 0.38, dry: 16, sky: '#bfe3d8', ground: '#7fae5d', accent: '#3e7d4e' },
  { id: 'summer', name: 'Summer', rain: 0.18, dry: 26, sky: '#bfe6f2', ground: '#8fbb5e', accent: '#d9a03c' },
  { id: 'autumn', name: 'Autumn', rain: 0.30, dry: 18, sky: '#f2d9b0', ground: '#9aa855', accent: '#c4652a' },
  { id: 'winter', name: 'Winter', rain: 0.12, dry: 8, sky: '#d9e6f0', ground: '#a8b8a0', accent: '#5b7d9e' },
];
export const YEAR_DAYS = DAYS_PER_SEASON * SEASONS.length;

export const START_COINS = 40;
export const GOAL_COINS = 600;
export const WATER_PER_POUR = 45;
export const MOISTURE_MAX = 100;
export const MOISTURE_GROW_MIN = 25;
export const DRY_DAYS_TO_WILT = 2;

// stage names shared by crops.js and render.js: 0..4 growing, 5 wilted.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young plant', 'Maturing', 'Ready to pick', 'Wilted'];

// days: watered days needed to reach Ready. water: moisture a bed wants.
// season: the season this crop loves (grows a day faster, sells for more).
// seedCost / sellPrice in coins. hue/leaf/fruit drive the canvas drawing.
export const CROPS = [
  { id: 'dawn-radish', name: 'Dawn Radish', days: 3, water: 30, season: 'spring', seedCost: 4, sellPrice: 11, fruit: '#e8556d', leaf: '#4da34d', shape: 'root' },
  { id: 'cloud-lettuce', name: 'Cloud Lettuce', days: 4, water: 40, season: 'spring', seedCost: 5, sellPrice: 14, fruit: '#a8d86a', leaf: '#6cbf5a', shape: 'leafy' },
  { id: 'star-tomato', name: 'Star Tomato', days: 6, water: 45, season: 'summer', seedCost: 8, sellPrice: 24, fruit: '#e84a30', leaf: '#3f8f3f', shape: 'vine' },
  { id: 'ember-pepper', name: 'Ember Pepper', days: 7, water: 35, season: 'summer', seedCost: 9, sellPrice: 28, fruit: '#f07d1e', leaf: '#3f8f3f', shape: 'bush' },
  { id: 'gold-squash', name: 'Gold Squash', days: 8, water: 50, season: 'autumn', seedCost: 11, sellPrice: 36, fruit: '#f2b63c', leaf: '#5a9e4a', shape: 'ground' },
  { id: 'velvet-bean', name: 'Velvet Bean', days: 5, water: 38, season: 'autumn', seedCost: 6, sellPrice: 19, fruit: '#7a5fb8', leaf: '#4da34d', shape: 'vine' },
  { id: 'frost-pea', name: 'Frost Pea', days: 5, water: 32, season: 'winter', seedCost: 6, sellPrice: 18, fruit: '#8fd0a8', leaf: '#5aa88a', shape: 'vine' },
  { id: 'moon-melon', name: 'Moon Melon', days: 10, water: 55, season: 'summer', seedCost: 14, sellPrice: 52, fruit: '#cfe8b8', leaf: '#4da34d', shape: 'ground' },
];

export const TOOLS = [
  { id: 'plant', name: 'Plant seeds', key: '1' },
  { id: 'water', name: 'Watering can', key: '2' },
  { id: 'harvest', name: 'Harvest', key: '3' },
  { id: 'clear', name: 'Clear bed', key: '4' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

export function seasonOfDay(dayOfYear) {
  const index = Math.min(SEASONS.length - 1, Math.floor((dayOfYear - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function dayOfSeason(dayOfYear) {
  return ((dayOfYear - 1) % DAYS_PER_SEASON) + 1;
}
