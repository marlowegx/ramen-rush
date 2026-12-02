// Ramen Rush — game entry: canvas setup, the frame loop, state machine
// (title -> play -> over), and the ?shot= staging hook for screenshots.
import { FIELD, STEP } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { World, EVENT_CATCH, EVENT_GOLDEN, EVENT_OVER, EVENT_SERVE, EVENT_SPOIL } from './world.js';
import { render, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7') || 7;
const world = new World(seed);
const input = new Input(canvas);
const sounds = new SoundBank();

let screen = SCREEN_TITLE;
let staged = null;

if (params.get('shot')) {
  staged = stageShot(params.get('shot'), world);
  screen = staged.screen;
  world.state = screen === SCREEN_OVER ? 'over' : 'play';
}

function playSoundFor(events) {
  if (events & EVENT_SPOIL) sounds.play('spoil');
  else if (events & EVENT_SERVE) sounds.play('serve');
  else if (events & EVENT_GOLDEN) sounds.play('golden');
  else if (events & EVENT_CATCH) sounds.play('catch');
  if (events & EVENT_OVER) sounds.play('over');
}

function setStatus(message) {
  const status = document.getElementById('status');
  if (status) status.textContent = message;
}

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!staged) {
    // Keep the drawn screen in step with the world's state, whatever set it.
    if (screen === SCREEN_PLAY && world.state === 'over') screen = SCREEN_OVER;
    if (screen === SCREEN_OVER && world.state === 'play') screen = SCREEN_PLAY;
    if (input.consumeMute()) {
      sounds.muted = !sounds.muted;
    }
    if (screen === SCREEN_TITLE) {
      world.time += dt;
      if (input.consumeStart()) {
        sounds.ensure();
        sounds.play('click');
        world.start();
        screen = SCREEN_PLAY;
        setStatus('Ramen Rush dimulai. Tangkap bahan pesanan.');
      }
    } else if (screen === SCREEN_PLAY) {
      if (input.consumePause()) {
        screen = SCREEN_TITLE;
        world.state = 'title';
      } else {
        accumulator += dt;
        while (accumulator >= STEP) {
          accumulator -= STEP;
          const events = world.step(STEP, input.steer(world.bowlX + 95));
          playSoundFor(events);
          if (events & EVENT_OVER) {
            screen = SCREEN_OVER;
            setStatus(`Game over. Skor akhir ${world.score}.`);
          }
        }
      }
    } else if (screen === SCREEN_OVER) {
      world.time += dt;
      if (input.consumeRestart() || input.consumeStart()) {
        sounds.ensure();
        sounds.play('click');
        world.start();
        screen = SCREEN_PLAY;
        setStatus('Ramen Rush dimulai lagi.');
      }
    }
  }
  render(ctx, world, screen);
  requestAnimationFrame(frame);
}

// Exposed for the screenshot driver and playtests: the live world and screen.
window.__ramen = { world, get screen() { return screen; }, sounds };
window.__ramenShot = staged ? { name: params.get('shot'), score: world.score, wave: world.wave, lives: world.lives, served: world.served, combo: world.combo } : null;

requestAnimationFrame(frame);
