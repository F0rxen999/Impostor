// Krajobraz za wszystkimi ekranami. Istnieje raz i nigdy się nie przeładowuje:
// ekrany mówią mu tylko, jaka jest pora i ile miejsca ma zająć, a on płynnie tam przechodzi.
import { html, useState, useRef, useLayoutEffect } from '../vendor/preact-htm.js';

// ---------- świat 2400 × 300, liczony raz ----------
const W = 2400;
const H = 300;
const wave = (base, parts) => (x) => base + parts.reduce((s, [amp, len, ph]) => s + amp * Math.sin((x / len) * Math.PI * 2 + ph), 0);
const area = (f, step = 40) => { let d = `M0 ${H}`; for (let x = 0; x <= W; x += step) d += `L${x} ${f(x).toFixed(1)}`; return `${d}L${W} ${H}Z`; };

const RIDGE = [[0, 120], [90, 84], [150, 104], [250, 52], [330, 92], [400, 70], [520, 22], [585, 62], [640, 44], [760, 98], [850, 64], [930, 86], [1040, 30], [1090, 54], [1160, 12], [1250, 70], [1310, 50], [1430, 100], [1520, 60], [1600, 82], [1720, 34], [1800, 78], [1880, 58], [2000, 104], [2110, 66], [2200, 90], [2310, 58], [2400, 96]];
const ridge = `M0 ${H}${RIDGE.map(([x, y]) => `L${x} ${y}`).join('')}L${W} ${H}Z`;
// Zacieniona strona każdego szczytu.
const facets = RIDGE.slice(1, -1).filter(([, y], i) => y < RIDGE[i][1] && y < RIDGE[i + 2][1]).map(([x, y]) => {
  const next = RIDGE[RIDGE.findIndex((p) => p[0] === x) + 1];
  return `M${x} ${y}L${next[0]} ${next[1]}L${next[0] - 10} ${next[1] + 90}L${x + 14} ${y + 70}L${x - 8} ${y + 38}Z`;
}).join('');

const far = wave(150, [[16, 900, 0.4], [7, 340, 1.9]]);
const mid = wave(190, [[18, 1100, 2.2], [6, 420, 0.3]]);
const low = wave(228, [[16, 1300, 4.1], [6, 520, 1.2]]);
const near = wave(268, [[12, 1500, 0.9], [4, 600, 2.6]]);

/** Świerki rosnące kępami wzdłuż grzbietu. */
function spruces(f, seed, n, size) {
  let d = '';
  let r = seed;
  const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let i = 0; i < n; i++) {
    const at = rnd() * W;
    for (let k = 0, m = 2 + Math.floor(rnd() * 5); k < m; k++) {
      const x = at + k * size * 0.5 + rnd() * 6;
      const h = size * (0.7 + rnd() * 0.7);
      const y = f(x) + 4;
      d += `M${x.toFixed(0)} ${(y - h).toFixed(0)}l${(h * 0.2).toFixed(1)} ${h.toFixed(1)}h${(-h * 0.4).toFixed(1)}Z`;
    }
  }
  return d;
}
const LAND = [
  ['land-ridge', ridge], ['land-facets', facets], ['land-far', area(far)],
  ['land-mid', area(mid) + spruces(mid, 77, 30, 22)], ['land-low', area(low) + spruces(low, 1234, 13, 34)], ['land-near', area(near)],
];

const clamp = (x) => Math.max(0, Math.min(1, x));
const THEME = { day: '#e6a284', dusk: '#c4644f', night: '#0e1230' };
let push = () => {};

export function Sky() {
  const [s, set] = useState({ t: 0, night: false, center: false, x: 0, y: 0, w: 0, h: 0 });
  push = set;
  const dark = s.night ? 1 : clamp((s.t - 0.8) / 0.2);
  const tone = dark > 0.5 ? 'night' : s.t > 0.55 ? 'dusk' : 'day';
  useLayoutEffect(() => { document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME[tone]); }, [tone]);
  return html`<div class=${`sky ${tone} ${s.center && !s.night ? 'clocked' : ''}`} aria-hidden="true" style=${{ left: `${s.x}px`, top: `${s.y}px`, width: s.w ? `${s.w}px` : '100%', height: `${s.h}px` }}>
    <i class="sky-dusk" style=${{ opacity: s.night ? 0 : clamp((s.t - 0.2) / 0.5) }}></i><i class="sky-night" style=${{ opacity: dark }}></i>
    <i class="stars" style=${{ opacity: dark }}></i><i class="stars twinkle" style=${{ opacity: dark }}></i>
    <i class="clouds" style=${{ opacity: (1 - dark) * (s.h > 200 ? 1 : 0.6) }}><i></i><i></i><i></i></i>
    <i class="sun" style=${{ transform: `translate3d(${s.center ? 0 : s.w * 0.27}px, ${s.night ? s.h + 190 : (s.center ? 0.36 : 0.3) * s.h + clamp(s.t) * s.h * 0.62}px, 0)` }}></i>
    <i class="moon" style=${{ transform: `translate3d(0, ${s.night ? 0 : 120}px, 0)`, opacity: s.night && s.h > 240 ? 1 : 0 }}></i>
    <svg class="land" viewBox=${`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">${LAND.map(([c, d]) => html`<path key=${c} class=${c} d=${d} />`)}</svg>
  </div>`;
}

/**
 * Miejsce na niebo w układzie ekranu. Samo nic nie rysuje, tylko zgłasza swoje wymiary.
 * t: 0 = jasny dzień, 1 = słońce zaszło; center: słońce na środku, pod zegarem.
 */
export function Scene({ t = 0, night = false, center = false, size = '', children }) {
  const ref = useRef();
  const want = useRef();
  want.current = { t, night, center };
  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => {
      const r = el.getBoundingClientRect();
      push({ ...want.current, x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);
  useLayoutEffect(() => { push((s) => ({ ...s, ...want.current })); }, [t, night, center]);
  return html`<div ref=${ref} class=${`scene ${size} ${night || t > 0.88 ? 'night' : ''}`}>${children}</div>`;
}
