// Ramen Rush — every pixel is drawn on canvas: the warm stall, the ticket,
// the bowl, the falling ingredients, the HUD and the title / game-over cards.
// No images, no emoji icons: ingredient glyphs are drawn shapes.
import { BOWL, FIELD, INGREDIENTS, MAX_LIVES, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const DISPLAY = "'Arial Black', 'Segoe UI', sans-serif";
const BODY = "'Trebuchet MS', Verdana, sans-serif";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, font, align, baseline) {
  ctx.fillStyle = color;
  ctx.font = font || `${size}px ${DISPLAY}`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = baseline || 'alphabetic';
  ctx.fillText(str, x, y);
}

/** One ingredient glyph, drawn as shapes, centred at (x, y) in radius r. */
export function drawIngredient(ctx, kind, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  const def = INGREDIENTS[kind];
  if (kind === 'noodle') {
    ctx.strokeStyle = '#F5A623';
    ctx.lineWidth = r * 0.22;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, i * r * 0.45);
      ctx.bezierCurveTo(-r * 0.3, i * r * 0.45 - r * 0.5, r * 0.3, i * r * 0.45 + r * 0.5, r * 0.8, i * r * 0.45);
      ctx.stroke();
    }
  } else if (kind === 'egg' || kind === 'golden') {
    if (kind === 'golden') {
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 22;
    }
    ctx.fillStyle = kind === 'golden' ? '#FFE98A' : '#FFFDF5';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.95, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    // The white reads on the white ticket only with an outline.
    ctx.strokeStyle = '#D9C08A';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = kind === 'golden' ? '#FFB800' : '#F5A623';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    if (kind === 'golden') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.18, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'naruto') {
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D9C08A';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.stroke();
    ctx.strokeStyle = '#FF8FA3';
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FF8FA3';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FF8FA3';
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.45, -r * 0.1, r * 0.5, -r * 0.45);
    ctx.stroke();
  } else if (kind === 'nori') {
    ctx.fillStyle = '#2E5339';
    roundRect(ctx, -r * 0.9, -r * 0.7, r * 1.8, r * 1.4, r * 0.2);
    ctx.fill();
    ctx.strokeStyle = '#4A7A58';
    ctx.lineWidth = r * 0.1;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, i * r * 0.35);
      ctx.lineTo(r * 0.7, i * r * 0.35);
      ctx.stroke();
    }
  } else if (kind === 'scallion') {
    for (let i = -1; i <= 1; i += 1) {
      ctx.strokeStyle = '#4A7A58';
      ctx.lineWidth = r * 0.18;
      ctx.beginPath();
      ctx.arc(i * r * 0.55, 0, r * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8FBF9A';
      ctx.beginPath();
      ctx.arc(i * r * 0.55, 0, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'chili') {
    ctx.fillStyle = '#E4572E';
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, -r * 0.2);
    ctx.quadraticCurveTo(0, -r * 1.1, r * 0.85, -r * 0.35);
    ctx.quadraticCurveTo(r * 0.4, r * 0.35, -r * 0.3, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.7, r * 0.35, -r * 0.8, -r * 0.2);
    ctx.fill();
    ctx.strokeStyle = '#2E5339';
    ctx.lineWidth = r * 0.16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.7, -r * 0.4);
    ctx.quadraticCurveTo(r * 1.05, -r * 0.7, r * 0.95, -r * 1.0);
    ctx.stroke();
  } else if (kind === 'bone') {
    ctx.strokeStyle = '#EDE6D6';
    ctx.lineWidth = r * 0.24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.lineTo(r * 0.85, 0);
    ctx.stroke();
    ctx.fillStyle = '#EDE6D6';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(sx * r * 0.85, -r * 0.2, r * 0.26, 0, Math.PI * 2);
      ctx.arc(sx * r * 0.85, r * 0.2, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#B8A98A';
    ctx.lineWidth = r * 0.08;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.3, -r * 0.28);
      ctx.lineTo(i * r * 0.3 + r * 0.14, r * 0.28);
      ctx.stroke();
    }
  } else if (kind === 'toast') {
    ctx.fillStyle = '#4A2E1B';
    roundRect(ctx, -r * 0.85, -r * 0.85, r * 1.7, r * 1.7, r * 0.25);
    ctx.fill();
    ctx.fillStyle = '#2E1A0E';
    roundRect(ctx, -r * 0.6, -r * 0.6, r * 1.2, r * 1.2, r * 0.18);
    ctx.fill();
    ctx.strokeStyle = '#6B4A2E';
    ctx.lineWidth = r * 0.1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -r * 0.2);
    ctx.lineTo(r * 0.4, r * 0.3);
    ctx.moveTo(-r * 0.3, r * 0.4);
    ctx.lineTo(r * 0.3, -r * 0.4);
    ctx.stroke();
  }
  ctx.restore();
  return def;
}

function drawHeart(ctx, x, y, r, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#E4572E' : '#E8D9BE';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.7, -r * 1.0, 0, -r * 0.35);
  ctx.bezierCurveTo(r * 0.7, -r * 1.0, r * 1.3, -r * 0.1, 0, r * 0.9);
  ctx.fill();
  ctx.strokeStyle = filled ? '#B73E1B' : '#C9B48F';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawBackground(ctx, time) {
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Warm awning stripes across the top.
  for (let i = 0; i < 16; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.tomato : PALETTE.cream;
    ctx.fillRect(i * 80, 0, 80, 26);
  }
  ctx.fillStyle = PALETTE.tomatoDark;
  ctx.fillRect(0, 26, FIELD.width, 4);
  // One hanging paper lantern, left only: the right side holds the hearts.
  const lx = 66;
  const sway = Math.sin(time * 0.7) * 5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, 30);
  ctx.lineTo(lx + sway, 66);
  ctx.stroke();
  ctx.fillStyle = PALETTE.yolk;
  ctx.beginPath();
  ctx.ellipse(lx + sway, 92, 26, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.tomato;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(lx + sway, 92, 26, 31, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tomato;
  text(ctx, '拉', lx + sway, 103, 24, PALETTE.tomato, `24px ${DISPLAY}`);
  // Wooden counter along the bottom.
  ctx.fillStyle = '#C98A4B';
  ctx.fillRect(0, FIELD.height - 34, FIELD.width, 34);
  ctx.fillStyle = '#A96F35';
  ctx.fillRect(0, FIELD.height - 34, FIELD.width, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 40; x < FIELD.width; x += 160) ctx.fillRect(x, FIELD.height - 29, 3, 29);
}

function drawTicket(ctx, world) {
  const ticket = world.ticket;
  const x = FIELD.width / 2 - 190;
  const y = 96;
  const w = 380;
  const h = 92;
  ctx.save();
  ctx.shadowColor = 'rgba(34,34,34,0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#FFFDF5';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.tomato;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  text(ctx, `ORDER #${ticket.orderNumber}`, x + 16, y + 26, 17, PALETTE.tomato, `17px ${DISPLAY}`, 'left');
  // Freshness bar: the tip shrinks as the ticket ages.
  ctx.fillStyle = '#EFE3C8';
  roundRect(ctx, x + w - 118, y + 12, 102, 12, 6);
  ctx.fill();
  ctx.fillStyle = ticket.freshness > 0.45 ? PALETTE.noriLight : PALETTE.tomato;
  roundRect(ctx, x + w - 118, y + 12, 102 * ticket.freshness, 12, 6);
  ctx.fill();
  text(ctx, 'TIP', x + w - 122, y + 24, 11, PALETTE.ink, `11px ${BODY}`, 'right');
  for (let i = 0; i < ticket.kinds.length; i += 1) {
    const kind = ticket.kinds[i];
    const cx = x + 62 + i * 118;
    const cy = y + 56;
    const done = ticket.caught.has(kind);
    if (done) {
      ctx.fillStyle = '#DFF0D8';
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    drawIngredient(ctx, kind, cx, cy, 24, 0);
    if (done) {
      ctx.strokeStyle = PALETTE.nori;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy);
      ctx.lineTo(cx - 3, cy + 11);
      ctx.lineTo(cx + 15, cy - 12);
      ctx.stroke();
    }
    text(ctx, INGREDIENTS[kind].label, cx, y + h - 6, 12, PALETTE.ink, `12px ${BODY}`);
  }
}

function drawHud(ctx, world) {
  // Wave, top left, clear of the lantern.
  text(ctx, 'WAVE', 128, 58, 20, PALETTE.tomato, `20px ${DISPLAY}`, 'left');
  text(ctx, String(world.wave), 128, 108, 52, PALETTE.ink, `52px ${DISPLAY}`, 'left');
  // Score, top centre, huge.
  text(ctx, 'SKOR', FIELD.width / 2, 46, 18, PALETTE.ink, `18px ${BODY}`);
  text(ctx, world.score.toLocaleString('en-US'), FIELD.width / 2, 92, 46, PALETTE.ink, `46px ${DISPLAY}`);
  // Lives: three customer hearts, top right.
  text(ctx, 'PELANGGAN', FIELD.width - 40, 46, 18, PALETTE.ink, `18px ${BODY}`, 'right');
  for (let i = 0; i < MAX_LIVES; i += 1) {
    drawHeart(ctx, FIELD.width - 56 - i * 48, 78, 18, i < world.lives);
  }
  // Combo, big on the right edge while it lasts.
  if (world.combo >= 2) {
    ctx.save();
    const pulse = 1 + Math.sin(world.time * 6) * 0.04;
    ctx.translate(FIELD.width - 90, 300);
    ctx.scale(pulse, pulse);
    ctx.rotate(-0.06);
    text(ctx, `x${world.combo}`, 0, 0, 64, PALETTE.tomato, `64px ${DISPLAY}`);
    text(ctx, 'KOMBO', 0, 30, 18, PALETTE.ink, `18px ${DISPLAY}`);
    ctx.restore();
  }
  // Golden egg armed: next serve pays triple.
  if (world.goldenArmed) {
    ctx.fillStyle = PALETTE.yolk;
    roundRect(ctx, FIELD.width / 2 - 150, 196, 300, 34, 17);
    ctx.fill();
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 2;
    roundRect(ctx, FIELD.width / 2 - 150, 196, 300, 34, 17);
    ctx.stroke();
    text(ctx, 'TELUR EMAS: SAJI BERIKUT x3', FIELD.width / 2, 219, 17, PALETTE.ink, `17px ${DISPLAY}`);
  }
}

function drawBowl(ctx, world, time) {
  const cx = world.bowlX + BOWL.width / 2;
  const top = BOWL.y;
  // Steam curls.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i += 1) {
    const sx = cx + i * 46;
    const phase = time * 1.4 + i * 1.8;
    ctx.beginPath();
    ctx.moveTo(sx, top - 8);
    ctx.bezierCurveTo(sx + Math.sin(phase) * 14, top - 34, sx - Math.sin(phase) * 10, top - 58, sx + Math.sin(phase + 1) * 12, top - 84);
    ctx.stroke();
  }
  // Chopsticks lifting noodles while a serve flashes.
  if (world.serveFlash > 0.25) {
    ctx.save();
    ctx.translate(cx + 30, top - 60);
    ctx.rotate(-0.5);
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.lineTo(0, 20);
    ctx.moveTo(12, -70);
    ctx.lineTo(12, 20);
    ctx.stroke();
    ctx.strokeStyle = '#F5A623';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-14 + i * 12, 22);
      ctx.quadraticCurveTo(-6 + i * 12, 44, 8 + i * 8, 26);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Bowl body.
  ctx.fillStyle = world.bowlFlash > 0 ? '#8C2B12' : PALETTE.tomato;
  ctx.beginPath();
  ctx.moveTo(cx - BOWL.width / 2, top);
  ctx.quadraticCurveTo(cx - BOWL.width / 2 + 8, top + BOWL.height, cx, top + BOWL.height);
  ctx.quadraticCurveTo(cx + BOWL.width / 2 - 8, top + BOWL.height, cx + BOWL.width / 2, top);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(cx - BOWL.width / 2, top - 6, BOWL.width, 12);
  // Broth surface with the ticket's caught ingredients floating in it.
  ctx.fillStyle = PALETTE.broth;
  ctx.beginPath();
  ctx.ellipse(cx, top + 2, BOWL.width / 2 - 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const caught = world.ticket ? [...world.ticket.caught] : [];
  caught.forEach((kind, i) => {
    drawIngredient(ctx, kind, cx - 52 + i * 52, top + 4, 16, 0);
  });
  // Bowl label.
  text(ctx, 'RAMEN', cx, top + 48, 22, '#FFFDF5', `22px ${DISPLAY}`);
}

function drawItems(ctx, world) {
  for (const item of world.items) {
    if (item.kind === 'golden') {
      ctx.save();
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 26;
      drawIngredient(ctx, 'golden', item.x, item.y, item.radius, item.angle);
      ctx.restore();
      text(ctx, 'x3', item.x, item.y - item.radius - 8, 18, '#B8860B', `18px ${DISPLAY}`);
    } else {
      drawIngredient(ctx, item.kind, item.x, item.y, item.radius, item.angle);
    }
  }
}

function drawFloating(ctx, world) {
  for (const note of world.floating) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, note.life * 1.6);
    text(ctx, note.text, note.x, note.y, note.size, note.color, `${note.size}px ${DISPLAY}`);
    ctx.restore();
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(255,246,232,0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'KEDAI RAMEN', FIELD.width / 2, 150, 30, PALETTE.tomato, `30px ${DISPLAY}`);
  text(ctx, 'RAMEN', FIELD.width / 2, 268, 120, PALETTE.ink, `120px ${DISPLAY}`);
  text(ctx, 'RUSH', FIELD.width / 2, 368, 120, PALETTE.tomato, `120px ${DISPLAY}`);
  text(ctx, 'Tangkap bahan pesanan. Satu bahan salah, mangkuk basi.', FIELD.width / 2, 424, 24, PALETTE.ink, `24px ${BODY}`);
  text(ctx, 'Panah kiri / kanan atau mouse untuk menggeser mangkuk', FIELD.width / 2, 458, 20, PALETTE.ink, `20px ${BODY}`);
  const blink = Math.sin(world.time * 4) > -0.2;
  if (blink) text(ctx, 'TEKAN SPASI / KLIK UNTUK MULAI', FIELD.width / 2, 530, 26, PALETTE.tomato, `26px ${DISPLAY}`);
  text(ctx, 'Telur emas = saji berikut x3  ·  3 hati pelanggan', FIELD.width / 2, 580, 18, PALETTE.ink, `18px ${BODY}`);
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(255,246,232,0.94)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'STALL CLOSED', FIELD.width / 2, 168, 84, PALETTE.tomato, `84px ${DISPLAY}`);
  text(ctx, 'GAME OVER', FIELD.width / 2, 226, 34, PALETTE.ink, `34px ${DISPLAY}`);
  text(ctx, 'SKOR AKHIR', FIELD.width / 2, 300, 22, PALETTE.ink, `22px ${BODY}`);
  text(ctx, world.score.toLocaleString('en-US'), FIELD.width / 2, 380, 88, PALETTE.ink, `88px ${DISPLAY}`);
  text(ctx, `Mangkuk tersaji: ${world.served}   ·   Kombo terbaik: x${world.bestCombo}`, FIELD.width / 2, 436, 24, PALETTE.ink, `24px ${BODY}`);
  text(ctx, `Penyebab: ${world.overReason}`, FIELD.width / 2, 474, 24, PALETTE.tomato, `24px ${BODY}`);
  const blink = Math.sin(world.time * 4) > -0.2;
  if (blink) text(ctx, 'TEKAN R / KLIK UNTUK BUKA LAGI', FIELD.width / 2, 548, 26, PALETTE.tomato, `26px ${DISPLAY}`);
}

export function render(ctx, world, screen) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawBackground(ctx, world.time);
  if (screen === SCREEN_TITLE) {
    drawBowl(ctx, world, world.time);
    drawTicket(ctx, world);
    drawTitle(ctx, world);
    return;
  }
  drawItems(ctx, world);
  drawBowl(ctx, world, world.time);
  drawTicket(ctx, world);
  drawHud(ctx, world);
  drawFloating(ctx, world);
  if (world.spoilFlash > 0) {
    ctx.fillStyle = `rgba(180,40,20,${world.spoilFlash * 0.22})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'BASI!', FIELD.width / 2, 420, 72, '#B73E1B', `72px ${DISPLAY}`);
  }
  if (screen === SCREEN_OVER) drawOver(ctx, world);
}
