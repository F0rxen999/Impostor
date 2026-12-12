// Dźwięki syntezowane w locie, bez plików. Nic nie gra, dopóki gracz czegoś nie dotknie.
//
// Wszystko idzie przez jeden tor: głośność → kompresor (żeby kilka dźwięków naraz nie trzeszczało)
// i delikatny pogłos, który robi z piknięć coś bliższego drewnianym dzwoneczkom.
// Melodie trzymają się jednej skali pentatonicznej, więc dźwięki z różnych chwil gry do siebie pasują.
import { store } from './store.js';

let ctx, bus, room, noiseBuf;
let on = store.get('sound', true);

function audio() {
  if (!on) return null;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      bus = ctx.createGain();
      bus.gain.value = 0.9;
      bus.connect(comp).connect(ctx.destination);
      room = ctx.createGain();
      room.gain.value = 0.18;
      room.comp = comp;
      // Pogłos liczy się chwilę, więc powstaje po pierwszym dźwięku, a nie w trakcie dotknięcia.
      setTimeout(buildVerb, 60);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

/** Odpowiedź impulsowa pogłosu: szum, który gaśnie przez ~0,9 s. */
function buildVerb() {
  const len = Math.floor(ctx.sampleRate * 0.9);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  let r = 12345;
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      r = (r * 1103515245 + 12345) & 0x7fffffff;
      const e = 1 - i / len;
      d[i] = (r / 0x3fffffff - 1) * e * e * e;
    }
  }
  const verb = ctx.createConvolver();
  verb.buffer = ir;
  room.connect(verb).connect(room.comp);
}

function out(c, node, wet = true) {
  node.connect(bus);
  if (wet) node.connect(room);
  return c;
}

/** Jeden ton z obwiednią. `body` dokłada cichą oktawę wyżej, co brzmi jak drewno albo dzwonek. */
function note(freq, at, len, { type = 'sine', vol = 0.16, to = freq, attack = 0.008, body = 0.35, wet = true } = {}) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + at;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  out(c, g, wet);
  const voices = [[type, 1, 1]];
  if (body) voices.push(['sine', 2.01, body], ['sine', 3.98, body / 3]);
  for (const [kind, mul, amp] of voices) {
    const o = c.createOscillator();
    const a = c.createGain();
    o.type = kind;
    o.frequency.setValueAtTime(freq * mul, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to * mul, t + len);
    a.gain.value = amp;
    o.connect(a).connect(g);
    o.start(t);
    o.stop(t + len + 0.03);
  }
}

/** Krótki szum przez filtr: stuknięcie, szelest karty, werbel. */
function noise(at, len, { vol = 0.1, freq = 2000, q = 1, type = 'bandpass', to = freq } = {}) {
  const c = audio();
  if (!c) return;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate >> 1, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime + at;
  const s = c.createBufferSource();
  const f = c.createBiquadFilter();
  const g = c.createGain();
  s.buffer = noiseBuf;
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (to !== freq) f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g);
  out(c, g, false);
  s.start(t, Math.random() * 0.2);
  s.stop(t + len + 0.02);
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
  o.connect(f).connect(g);
  out(c, g);
  o.start(t); trem.start(t);
  o.stop(t + len); trem.stop(t + len);
}

// Pentatonika C-dur: C D E G A w kilku oktawach.
const P = { C4: 262, D4: 294, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, C6: 1047, E6: 1319, G3: 196, A3: 220, E3: 165, C3: 131 };

// Ten sam dźwięk dwa razy w ciągu chwili brzmi jak trzask, więc powtórki są cicho pomijane.
const last = {};
const once = (name, gap, fn) => (...a) => {
  const now = performance.now();
  if (now - (last[name] || 0) < gap) return;
  last[name] = now;
  fn(...a);
};

export const sfx = {
  tap: once('tap', 40, () => { note(P.G5, 0, 0.07, { vol: 0.05, body: 0.6, wet: false }); noise(0, 0.025, { vol: 0.025, freq: 3500, q: 2 }); }),
  flip: once('flip', 80, () => { noise(0, 0.14, { vol: 0.06, freq: 900, to: 3200, q: 0.8 }); note(P.D5, 0.04, 0.18, { vol: 0.06, to: P.A5 }); }),
  join: once('join', 150, () => { note(P.E5, 0, 0.18, { vol: 0.11 }); note(P.A5, 0.08, 0.3, { vol: 0.11 }); }),
  leave: once('leave', 150, () => { note(P.A4, 0, 0.18, { vol: 0.08 }); note(P.E4, 0.09, 0.3, { vol: 0.08 }); }),
  msg: once('msg', 250, () => note(P.C6, 0, 0.12, { vol: 0.05, body: 0.2 })),
  pop: once('pop', 60, () => note(P.E5 + Math.random() * 120, 0, 0.09, { vol: 0.06, to: P.A5, body: 0 })),
  tick: () => noise(0, 0.03, { vol: 0.06, freq: 4200, q: 6 }),
  warn: () => { note(P.A5, 0, 0.09, { vol: 0.07, body: 0.1, wet: false }); noise(0, 0.03, { vol: 0.05, freq: 5000, q: 6 }); },
  vote: once('vote', 120, () => { noise(0, 0.06, { vol: 0.14, freq: 420, q: 1.5, type: 'lowpass' }); note(P.G3, 0, 0.16, { vol: 0.14, body: 0.15, wet: false }); }),
  turn: once('turn', 200, () => { note(P.G4, 0, 0.16, { vol: 0.12 }); note(P.C5, 0.1, 0.18, { vol: 0.12 }); note(P.E5, 0.2, 0.36, { vol: 0.13 }); }),
  dusk: once('dusk', 400, () => {
    // Gong o zachodzie: niski ton z długim ogonem i lekkim biciem dwóch strun.
    note(P.G3, 0, 1.8, { vol: 0.16, attack: 0.02, body: 0.5 });
    note(P.G3 * 1.006, 0, 1.6, { vol: 0.1, attack: 0.02, body: 0 });
    note(P.D4, 0.22, 1.4, { vol: 0.1, attack: 0.03 });
  }),
  reveal: once('reveal', 400, () => {
    // Werbel, który przyspiesza, a potem uderzenie.
    for (let i = 0, at = 0; i < 14; i++) { noise(at, 0.07, { vol: 0.03 + i * 0.006, freq: 1800, q: 0.7 }); at += 0.09 - i * 0.004; }
    noise(0.9, 0.4, { vol: 0.16, freq: 160, q: 0.7, type: 'lowpass' });
    note(P.C3, 0.9, 0.6, { vol: 0.16, body: 0.3 });
  }),
  win: once('win', 400, () => {
    [P.C5, P.E5, P.G5, P.C6].forEach((f, i) => note(f, i * 0.1, 0.45, { vol: 0.13 }));
    [P.E6, P.G5 * 2].forEach((f, i) => note(f, 0.42 + i * 0.07, 0.6, { vol: 0.05, body: 0 }));
  }),
  lose: once('lose', 400, () => [P.A4, P.G4, P.E4, P.C4].forEach((f, i) => note(f, i * 0.16, 0.45, { type: 'triangle', vol: 0.1, body: 0.15, to: f * 0.98 }))),
  bleat: () => bleat(0.85 + Math.random() * 0.35),
};

let shake = store.get('buzz', true);
export const buzz = (ms) => { try { if (shake && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch { /* bez wibracji */ } };
export const buzzOn = () => shake;
export const setBuzz = (v) => { shake = v; store.set('buzz', v); buzz(40); };

// iOS i Android pozwalają uruchomić dźwięk tylko w trakcie dotknięcia, a po rozmowie telefonicznej usypiają go znowu.
for (const ev of ['pointerup', 'keydown']) addEventListener(ev, () => { if (on && ctx?.state !== 'running') audio(); }, { passive: true });
// W tle karta nic nie gra, więc kontekst dźwięku idzie spać i nie zjada baterii.
addEventListener('visibilitychange', () => { if (ctx && document.visibilityState === 'hidden') ctx.suspend().catch(() => {}); });

export const soundOn = () => on;
export const setSound = (v) => { on = v; store.set('sound', v); if (v) sfx.join(); };
