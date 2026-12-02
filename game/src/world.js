// Ramen Rush — the game world: one bowl, falling ingredients, tickets,
// combo, lives, waves and the golden egg. Pure state + step(); rendering
// lives in render.js, staging in shots.js.
import {
  BASE_SERVE, BOWL, FALL_MAX, FALL_PER_WAVE, FALL_START, FIELD,
  GOLDEN_EVERY_SECONDS, GOLDEN_MULTIPLIER, INGREDIENTS, MAX_COMBO,
  MAX_LIVES, SPAWN_MIN_SECONDS, SPAWN_START_SECONDS, TIP_MAX,
} from './config.js';
import { mulberry32, pickWeighted } from './rng.js';
import { Ticket } from './ticket.js';

export const EVENT_NONE = 0;
export const EVENT_CATCH = 1;
export const EVENT_SPOIL = 2;
export const EVENT_SERVE = 4;
export const EVENT_GOLDEN = 8;
export const EVENT_OVER = 16;

export class World {
  constructor(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.state = 'title';
    this.score = 0;
    this.served = 0;
    this.bestCombo = 0;
    this.combo = 0;
    this.lives = MAX_LIVES;
    this.wave = 1;
    this.orderNumber = 1;
    this.goldenArmed = false;
    this.goldenAt = 0;
    this.bowlX = FIELD.width / 2 - BOWL.width / 2;
    this.bowlFlash = 0;
    this.serveFlash = 0;
    this.spoilFlash = 0;
    this.items = [];
    this.spawnTimer = 0.6;
    this.goldenTimer = GOLDEN_EVERY_SECONDS * 0.6;
    this.time = 0;
    this.overReason = '';
    this.ticket = new Ticket(this.rng, this.wave, this.orderNumber);
    this.floating = [];
  }

  start() {
    this.reset();
    this.state = 'play';
  }

  fallSpeed() {
    return Math.min(FALL_MAX, FALL_START + (this.wave - 1) * FALL_PER_WAVE);
  }

  spawnInterval() {
    return Math.max(SPAWN_MIN_SECONDS, SPAWN_START_SECONDS - (this.wave - 1) * 0.09);
  }

  spawnPool() {
    return Object.entries(INGREDIENTS)
      .filter(([, def]) => def.fromWave <= this.wave && def.weight > 0)
      .map(([kind, def]) => ({ kind, weight: def.weight }));
  }

  spawnItem(kind, x) {
    const def = INGREDIENTS[kind];
    const speed = this.fallSpeed() * (0.85 + this.rng() * 0.35) * (kind === 'golden' ? 1.45 : 1);
    this.items.push({
      kind,
      x: x ?? 60 + this.rng() * (FIELD.width - 120),
      y: -50,
      radius: def.radius,
      speed,
      spin: (this.rng() - 0.5) * 1.6,
      angle: this.rng() * Math.PI * 2,
      caught: false,
    });
  }

  spawnGolden() {
    this.spawnItem('golden');
  }

  newTicket() {
    this.orderNumber += 1;
    this.ticket = new Ticket(this.rng, this.wave, this.orderNumber);
  }

  serveBowl() {
    const tip = Math.round(TIP_MAX * this.ticket.freshness);
    let points = BASE_SERVE * this.wave + tip;
    if (this.goldenArmed) points *= GOLDEN_MULTIPLIER;
    points *= 1 + this.combo * 0.1;
    points = Math.round(points);
    this.score += points;
    this.served += 1;
    this.combo = Math.min(MAX_COMBO, this.combo + 1);
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.goldenArmed = false;
    this.serveFlash = 1;
    this.floating.push({ text: `+${points.toLocaleString('en-US')}`, x: FIELD.width / 2, y: 300, life: 1.2, color: '#E4572E', size: 44 });
    if (this.served % 3 === 0) this.wave += 1;
    this.newTicket();
    return points;
  }

  spoilBowl() {
    if (this.lives <= 0) return EVENT_OVER;
    this.lives -= 1;
    this.combo = 0;
    this.spoilFlash = 1;
    this.bowlFlash = 1;
    this.ticket.caught.clear();
    this.floating.push({ text: 'BASI!', x: FIELD.width / 2, y: 330, life: 1.4, color: '#B73E1B', size: 64 });
    if (this.lives <= 0) {
      this.state = 'over';
      this.overReason = '3 mangkuk basi';
      return EVENT_OVER;
    }
    return EVENT_NONE;
  }

  catchItem(item) {
    item.caught = true;
    const def = INGREDIENTS[item.kind];
    if (item.kind === 'golden') {
      this.goldenArmed = true;
      this.floating.push({ text: 'TELUR EMAS! Saji berikut x3', x: FIELD.width / 2, y: 260, life: 1.4, color: '#F5A623', size: 34 });
      return EVENT_GOLDEN;
    }
    if (def.bad) return this.spoilBowl();
    if (this.ticket.catchKind(item.kind)) {
      this.floating.push({ text: def.label, x: item.x, y: item.y, life: 0.8, color: '#2E5339', size: 26 });
      if (this.ticket.complete) {
        this.serveBowl();
        return EVENT_SERVE;
      }
      return EVENT_CATCH;
    }
    // A good ingredient nobody ordered: it drops out of the bowl, no harm.
    this.floating.push({ text: 'Bukan pesanan', x: item.x, y: item.y, life: 0.7, color: '#222222', size: 20 });
    return EVENT_CATCH;
  }

  step(dt, steer) {
    if (this.state !== 'play') return EVENT_NONE;
    this.time += dt;
    let events = EVENT_NONE;

    // Bowl movement.
    const speed = BOWL.speed;
    this.bowlX += steer * speed * dt;
    this.bowlX = Math.max(8, Math.min(FIELD.width - BOWL.width - 8, this.bowlX));

    // Ticket clock: slow tickets pay a smaller tip.
    this.ticket.timeLeft -= dt;

    // Spawning.
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.spawnInterval();
      const pool = this.spawnPool();
      if (pool.length > 0) this.spawnItem(pickWeighted(this.rng, pool).kind);
    }
    this.goldenTimer -= dt;
    if (this.goldenTimer <= 0) {
      this.goldenTimer = GOLDEN_EVERY_SECONDS;
      this.spawnGolden();
    }

    // Falling + catching.
    const bowlTop = BOWL.y;
    const bowlCenter = this.bowlX + BOWL.width / 2;
    for (const item of this.items) {
      if (item.caught) continue;
      item.y += item.speed * dt;
      item.angle += item.spin * dt;
      const inBowlBand = item.y + item.radius >= bowlTop && item.y - item.radius <= bowlTop + BOWL.height;
      if (inBowlBand && Math.abs(item.x - bowlCenter) <= BOWL.radius) {
        events |= this.catchItem(item);
        if (this.state === 'over') events |= EVENT_OVER;
      }
    }
    this.items = this.items.filter((item) => !item.caught && item.y < FIELD.height + 80);

    // Flashes and floating text decay.
    this.bowlFlash = Math.max(0, this.bowlFlash - dt * 2.2);
    this.serveFlash = Math.max(0, this.serveFlash - dt * 1.6);
    this.spoilFlash = Math.max(0, this.spoilFlash - dt * 1.4);
    for (const note of this.floating) {
      note.life -= dt;
      note.y -= 34 * dt;
    }
    this.floating = this.floating.filter((note) => note.life > 0);
    return events;
  }
}
