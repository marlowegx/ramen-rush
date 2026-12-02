// Ramen Rush — the order ticket: three ingredients the stall must catch.
// A ticket is a small set of kinds; catching one checks it off. Completing
// all three serves the bowl. Tickets never ask for a bad ingredient.
import { INGREDIENTS, TICKET_SECONDS, TICKET_SIZE } from './config.js';

export class Ticket {
  constructor(rng, wave, orderNumber) {
    this.rng = rng;
    this.orderNumber = orderNumber;
    this.kinds = this.drawKinds(wave);
    this.caught = new Set();
    this.timeLeft = TICKET_SECONDS;
  }

  drawKinds(wave) {
    const pool = Object.entries(INGREDIENTS)
      .filter(([, def]) => !def.bad && def.fromWave <= wave && def.weight > 0)
      .map(([kind]) => kind);
    const kinds = [];
    while (kinds.length < TICKET_SIZE && pool.length > 0) {
      const index = Math.floor(this.rng() * pool.length);
      kinds.push(pool.splice(index, 1)[0]);
    }
    return kinds;
  }

  wants(kind) {
    return this.kinds.includes(kind) && !this.caught.has(kind);
  }

  catchKind(kind) {
    if (!this.wants(kind)) return false;
    this.caught.add(kind);
    return true;
  }

  get complete() {
    return this.caught.size >= this.kinds.length;
  }

  get progress() {
    return this.caught.size;
  }

  /** Freshness 0..1: how much of the ticket's time is left. Drives the tip. */
  get freshness() {
    return Math.max(0, this.timeLeft / TICKET_SECONDS);
  }
}
