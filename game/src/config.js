// Ramen Rush — shared constants: palette, field, ingredients, tuning.
// Palette is the brief's warm ramen-stall set: bright cream, tomato red,
// egg yolk, dark nori green, ink. Nothing dark-neon.
export const PALETTE = {
  cream: '#FFF6E8',
  creamDark: '#F7E7C8',
  tomato: '#E4572E',
  tomatoDark: '#B73E1B',
  yolk: '#FFC53D',
  yolkDeep: '#F5A623',
  nori: '#2E5339',
  noriLight: '#4A7A58',
  ink: '#222222',
  white: '#FFFFFF',
  broth: '#F2A541',
  steam: '#FFFFFF',
};

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const BOWL = { width: 190, height: 64, y: 618, speed: 620, radius: 92 };
export const MAX_LIVES = 3;
export const MAX_COMBO = 5;
export const GOLDEN_MULTIPLIER = 3;

// One ingredient definition per kind. `bad` kinds spoil the bowl when caught.
// `fromWave` gates when a kind first appears; `weight` is the spawn share.
export const INGREDIENTS = {
  noodle:   { label: 'Mie',      bad: false, fromWave: 1, weight: 26, color: '#F5A623', radius: 30 },
  egg:      { label: 'Telur',    bad: false, fromWave: 1, weight: 20, color: '#FFC53D', radius: 28 },
  naruto:   { label: 'Naruto',   bad: false, fromWave: 1, weight: 16, color: '#FF8FA3', radius: 28 },
  nori:     { label: 'Nori',     bad: false, fromWave: 1, weight: 16, color: '#2E5339', radius: 28 },
  scallion: { label: 'Daun bawang', bad: false, fromWave: 2, weight: 12, color: '#4A7A58', radius: 26 },
  chili:    { label: 'Cabai',    bad: false, fromWave: 3, weight: 10, color: '#E4572E', radius: 26 },
  bone:     { label: 'Tulang ikan', bad: true, fromWave: 2, weight: 9, color: '#EDE6D6', radius: 30 },
  toast:    { label: 'Roti gosong', bad: true, fromWave: 1, weight: 9, color: '#4A2E1B', radius: 30 },
  golden:   { label: 'Telur emas', bad: false, fromWave: 1, weight: 0, color: '#FFD700', radius: 32 },
};

export const TICKET_SIZE = 3;
export const BASE_SERVE = 100;
export const TIP_MAX = 60;
export const TICKET_SECONDS = 26;
export const GOLDEN_EVERY_SECONDS = 34;
export const SPAWN_START_SECONDS = 1.15;
export const SPAWN_MIN_SECONDS = 0.42;
export const FALL_START = 150;
export const FALL_PER_WAVE = 26;
export const FALL_MAX = 470;
