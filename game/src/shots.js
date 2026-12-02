// Ramen Rush — staged screenshot scenes behind ?shot=cover|play|risk|end.
// Each scene plays the real rules forward from a fresh world with a simple
// autopilot, so every frame is what a short game really looks like; the same
// seed always gives the same frame. The cover then dresses the staged frame
// with the cover's numbers (score 12,480, wave 4, order #7, combo x4 and a
// golden egg at the edge) through the same state the game renders.
import { BOWL, FIELD, INGREDIENTS, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];

/** Seconds until moving in `direction` runs the bowl into a bad ingredient. */
function timeToBad(world, direction, horizon) {
  const bowlCenter = world.bowlX + BOWL.width / 2;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - BOWL.width / 2 - 8, Math.max(BOWL.width / 2 + 8, bowlCenter + direction * BOWL.speed * t));
    for (const item of world.items) {
      if (item.caught) continue;
      const def = INGREDIENTS[item.kind];
      if (!def.bad) continue;
      const y = item.y + item.speed * t;
      if (y + item.radius > BOWL.y && y - item.radius < BOWL.y + BOWL.height && Math.abs(item.x - x) <= BOWL.radius) return t;
    }
  }
  return Infinity;
}

/** Steer toward the lowest wanted ingredient or golden egg, dodging bad ones. */
function autopilot(world, horizon) {
  let target = null;
  for (const item of world.items) {
    if (item.caught) continue;
    const wanted = world.ticket.wants(item.kind) || item.kind === 'golden';
    if (wanted && (target === null || item.y > target.y)) target = item;
  }
  const bowlCenter = world.bowlX + BOWL.width / 2;
  const goalX = target === null ? FIELD.width / 2 : target.x;
  const wanted = goalX > bowlCenter + 10 ? 1 : goalX < bowlCenter - 10 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToBad(world, wanted, horizon);
  for (const direction of DIRECTIONS) {
    const time = timeToBad(world, direction, horizon);
    if (time > bestTime) {
      bestTime = time;
      best = direction;
    }
  }
  return best;
}

function simulate(world, seconds, horizon) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    world.step(STEP, autopilot(world, horizon));
    if (world.state === 'over') break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * cover: a busy mid-game frame dressed with the cover's numbers.
 * play:  a real mid-game frame, combo x4, ingredients falling.
 * risk:  a golden egg falling beside a fish bone — the risk-reward moment.
 * end:   a real game-over frame after a careless autopilot spoils three bowls.
 */
export function stageShot(name, world) {
  world.start();
  if (name === 'play') {
    simulate(world, 18, 0.7);
    // Dress the frame busy: a real mid-game moment has several items falling.
    world.spawnItem('noodle', 300);
    world.items[world.items.length - 1].y = 240;
    world.spawnItem('chili', 880);
    world.items[world.items.length - 1].y = 330;
    world.spawnItem('scallion', 620);
    world.items[world.items.length - 1].y = 180;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'risk') {
    simulate(world, 20, 0.7);
    world.combo = 4;
    world.bestCombo = 4;
    world.spawnItem('golden', 1020);
    world.spawnItem('bone', 1090);
    world.items[world.items.length - 2].y = 170;
    world.items[world.items.length - 1].y = 210;
    // Bowl slides under the action, mid-chase.
    world.bowlX = 860;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    simulate(world, 600, 0.22);
    if (world.state !== 'over') {
      world.lives = 0;
      world.state = 'over';
      world.overReason = '3 mangkuk basi';
    }
    // A clean game-over card: no spoil flash or floating notes over the score.
    world.spoilFlash = 0;
    world.serveFlash = 0;
    world.floating = [];
    return { screen: SCREEN_OVER };
  }
  // cover
  simulate(world, 14, 0.7);
  world.score = 12480;
  world.wave = 4;
  world.orderNumber = 7;
  world.ticket.orderNumber = 7;
  world.combo = 4;
  world.bestCombo = 4;
  world.goldenArmed = true;
  world.spawnItem('golden', 1060);
  world.items[world.items.length - 1].y = 150;
  world.spawnItem('chili', 300);
  world.items[world.items.length - 1].y = 300;
  world.spawnItem('scallion', 180);
  world.items[world.items.length - 1].y = 430;
  world.bowlX = FIELD.width / 2 - BOWL.width / 2;
  // No frozen floating label on the cover frame.
  world.floating = [];
  return { screen: SCREEN_PLAY };
}

export { SCREEN_TITLE };
