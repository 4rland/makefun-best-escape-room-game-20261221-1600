// sound.js — a tiny WebAudio voice for clicks, the dial's ratchet, the padlock and the door
// chime. Nothing is loaded: every sound is shaped from an oscillator or a noise burst, so the
// game stays offline. The browser only starts the audio context on the first click.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function resumeAudio() {
  const a = audio();
  if (a && a.state === 'suspended') a.resume();
}

function tone(freq, dur, type, gain, slideTo) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(0.0001, a.currentTime);
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  osc.connect(g).connect(a.destination);
  osc.start();
  osc.stop(a.currentTime + dur + 0.02);
}

function noise(dur, gain, filterHz) {
  const a = audio();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.22 * white) / 1.22;
    d[i] = last * 3;
  }
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = filterHz;
  const g = a.createGain();
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

export function click() {
  tone(520, 0.05, 'square', 0.03, 340);
}

export function itemGet() {
  tone(660, 0.16, 'triangle', 0.07, 990);
  tone(990, 0.22, 'sine', 0.045, 1320);
}

export function dialRatchet() {
  noise(0.06, 0.09, 2400);
  tone(180, 0.05, 'square', 0.025, 120);
}

export function lockClack() {
  noise(0.09, 0.14, 900);
  tone(110, 0.09, 'square', 0.05, 70);
}

export function latchOpen() {
  noise(0.22, 0.12, 500);
  tone(146, 0.3, 'sine', 0.05, 98);
}

export function refused() {
  tone(140, 0.22, 'sawtooth', 0.05, 110);
  tone(120, 0.26, 'sawtooth', 0.04, 98);
}

export function unlocked() {
  [523, 659, 784, 1046].forEach((f, i) => {
    setTimeout(() => tone(f, 0.24, 'triangle', 0.06), i * 95);
  });
}
