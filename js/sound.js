// Dźwięki syntezowane w locie, bez plików. Nic nie gra, dopóki gracz czegoś nie dotknie.
import { store } from './store.js';

let ctx;
let on = store.get('sound', true);

function audio() {
  if (!on) return null;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

function note(freq, at, len, { type = 'triangle', vol = 0.16, to = freq } = {}) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

/** Beee. Piła z szybkim drżeniem przepuszczona przez filtr. */
function bleat(pitch = 1) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const len = 0.55;
  const o = c.createOscillator();
  const trem = c.createOscillator();
  const depth = c.createGain();
  const g = c.createGain();
  const f = c.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(330 * pitch, t);
  o.frequency.linearRampToValueAtTime(270 * pitch, t + len);
  trem.frequency.value = 13;
  depth.gain.value = 0.05;
  trem.connect(depth).connect(g.gain);
  f.type = 'bandpass';
  f.frequency.value = 1100 * pitch;
  f.Q.value = 1.4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.13, t + 0.05);
  g.gain.linearRampToValueAtTime(0.0001, t + len);
  o.connect(f).connect(g).connect(c.destination);
  o.start(t); trem.start(t);
  o.stop(t + len); trem.stop(t + len);
}

export const sfx = {
  tap: () => note(420, 0, 0.06, { vol: 0.07 }),
  flip: () => note(240, 0, 0.16, { to: 620, vol: 0.09 }),
  join: () => { note(520, 0, 0.1); note(780, 0.09, 0.14); },
  tick: () => note(900, 0, 0.05, { type: 'square', vol: 0.035 }),
  turn: () => { note(660, 0, 0.12); note(880, 0.12, 0.2); },
  dusk: () => { note(392, 0, 0.5, { vol: 0.2 }); note(294, 0.28, 0.8, { vol: 0.2 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.28)),
  lose: () => [392, 370, 349, 262].forEach((f, i) => note(f, i * 0.17, 0.32, { type: 'sawtooth', vol: 0.08 })),
  bleat: () => bleat(0.85 + Math.random() * 0.35),
};

let shake = store.get('buzz', true);
export const buzz = (ms) => { try { if (shake && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch { /* bez wibracji */ } };
export const buzzOn = () => shake;
export const setBuzz = (v) => { shake = v; store.set('buzz', v); buzz(40); };

// iOS i Android pozwalają uruchomić dźwięk tylko w trakcie dotknięcia, a po rozmowie telefonicznej usypiają go znowu.
for (const ev of ['pointerup', 'keydown']) addEventListener(ev, () => { if (on && ctx?.state !== 'running') audio(); }, { passive: true });

export const soundOn = () => on;
export const setSound = (v) => { on = v; store.set('sound', v); if (v) sfx.tap(); };
