// Ramen Rush — all sounds are synthesized with WebAudio, no audio files.
// Short blips: catch (plip), serve (two-note chime), spoil (low buzz),
// golden egg (rising arpeggio), game over (descending line).
const NOTE = { C5: 523.25, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5 };

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensure() {
    if (this.context === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  tone(freq, start, duration, type, gain) {
    if (this.context === null || this.muted) return;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(this.context.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  play(name) {
    if (this.context === null || this.muted) return;
    const now = this.context.currentTime;
    if (name === 'catch') this.tone(NOTE.E5, now, 0.09, 'sine', 0.16);
    else if (name === 'serve') {
      this.tone(NOTE.C5, now, 0.1, 'triangle', 0.2);
      this.tone(NOTE.G5, now + 0.09, 0.14, 'triangle', 0.2);
      this.tone(NOTE.C6, now + 0.18, 0.2, 'triangle', 0.18);
    } else if (name === 'spoil') {
      this.tone(140, now, 0.28, 'sawtooth', 0.14);
      this.tone(98, now + 0.05, 0.3, 'sawtooth', 0.12);
    } else if (name === 'golden') {
      this.tone(NOTE.C5, now, 0.09, 'sine', 0.18);
      this.tone(NOTE.E5, now + 0.08, 0.09, 'sine', 0.18);
      this.tone(NOTE.G5, now + 0.16, 0.09, 'sine', 0.18);
      this.tone(NOTE.E6, now + 0.24, 0.22, 'sine', 0.2);
    } else if (name === 'over') {
      this.tone(NOTE.A5, now, 0.22, 'triangle', 0.18);
      this.tone(NOTE.E5, now + 0.2, 0.22, 'triangle', 0.18);
      this.tone(NOTE.C5, now + 0.4, 0.4, 'triangle', 0.18);
    } else if (name === 'click') this.tone(NOTE.G5, now, 0.06, 'sine', 0.12);
  }
}
