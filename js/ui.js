// Klocki wspólne dla obu trybów.
import { html, useState, useEffect, useRef } from '../vendor/preact-htm.js';
import { Icon } from './icons.js';
import { Avatar } from './art.js';
import { WILD } from './engine.js';
import { AVATARS } from './avatars.js';
import { sfx, soundOn, setSound } from './sound.js';

export const plural = (n, one, few, many) => {
  if (n === 1) return one;
  const d = n % 10;
  const h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
};
export const count = (n, ...forms) => `${n} ${plural(n, ...forms)}`;
export const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const Btn = ({ kind = 'main', icon, children, onClick, cls = '', ...rest }) => html`
  <button type="button" class=${`btn ${kind} ${cls}`} onClick=${(e) => { sfx.tap(); onClick?.(e); }} ...${rest}>${icon && html`<${Icon} n=${icon} />`}<span>${children}</span></button>`;

export const IconBtn = ({ icon, label, onClick, cls = '', badge, ...rest }) => html`
  <button type="button" class=${`iconbtn ${cls}`} aria-label=${label} title=${label} onClick=${onClick} ...${rest}><${Icon} n=${icon} />${badge ? html`<b class="badge">${badge}</b>` : null}</button>`;

export const Switch = ({ on, set, label, note, disabled }) => html`
  <label class=${`row ${disabled ? 'off' : ''}`}>
    <span class="row-text"><b>${label}</b>${note && html`<small>${note}</small>`}</span>
    <input type="checkbox" role="switch" checked=${on} disabled=${disabled} onChange=${(e) => { sfx.tap(); set(e.currentTarget.checked); }} /><i class="switch" aria-hidden="true"></i>
  </label>`;

let seg = 0;
export function Segmented({ value, set, options, label, note, disabled }) {
  const [name] = useState(() => `seg${seg++}`);
  return html`<fieldset class=${`row seg-row ${disabled ? 'off' : ''}`} disabled=${disabled}>
    <legend class="row-text"><b>${label}</b>${note && html`<small>${note}</small>`}</legend>
    <div class="seg">${options.map(([v, text]) => html`<label key=${v}><input type="radio" name=${name} checked=${v === value} onChange=${() => { sfx.tap(); set(v); }} /><span>${text}</span></label>`)}</div>
  </fieldset>`;
}

export const Stepper = ({ label, note, value, text, min, max, step, set }) => html`
  <div class="row"><span class="row-text"><b>${label}</b>${note && html`<small>${note}</small>`}</span>
    <div class="stepper">
      <${IconBtn} icon="minus" label=${`${label}: mniej`} disabled=${value <= min} onClick=${() => set(Math.max(min, value - step))} />
      <output aria-live="polite">${text}</output>
      <${IconBtn} icon="plus" label=${`${label}: więcej`} disabled=${value >= max} onClick=${() => set(Math.min(max, value + step))} />
    </div></div>`;

/** Okienko na natywnym <dialog>: fokus, Esc i czytniki ekranu działają same. */
export function Sheet({ title, close, children, cls = '' }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return html`<dialog ref=${ref} class=${`sheet ${cls}`} aria-label=${title} onCancel=${(e) => { e.preventDefault(); close(); }} onClick=${(e) => { if (e.target === ref.current) close(); }}>
    <div class="sheet-in"><header><h2>${title}</h2><${IconBtn} icon="x" label="Zamknij" onClick=${close} /></header>${children}</div>
  </dialog>`;
}

export const Confirm = ({ title, text, yes, no = 'Wróć', onYes, close, danger = true }) => html`
  <${Sheet} title=${title} close=${close}><p>${text}</p>
    <div class="actions"><${Btn} kind=${danger ? 'danger' : 'main'} onClick=${() => { close(); onYes(); }}>${yes}<//><${Btn} kind="ghost" onClick=${close}>${no}<//></div>
  <//>`;

// ---------- powiadomienia ----------
let pushToast = () => {};
export const toast = (text) => pushToast(text);
export function Toasts() {
  const [list, set] = useState([]);
  pushToast = (text) => {
    const id = Math.random();
    set((l) => [...l.slice(-2), { id, text }]);
    setTimeout(() => set((l) => l.filter((x) => x.id !== id)), 3800);
  };
  // Dialog jest w warstwie top-layer, więc komunikat też musi się tam znaleźć.
  const ref = useRef();
  useEffect(() => { const el = ref.current; if (!el.showPopover) return; if (el.matches(':popover-open')) el.hidePopover(); if (list.length) el.showPopover(); }, [list]);
  return html`<div class="toasts" ref=${ref} popover="manual" role="status" aria-live="polite">${list.map((t) => html`<div class="toast" key=${t.id}>${t.text}</div>`)}</div>`;
}

// ---------- scena: pastwisko, nad którym zachodzi słońce ----------
const SKY = [[0, [255, 201, 214]], [0.45, [255, 190, 150]], [0.75, [240, 120, 92]], [0.92, [110, 62, 120]], [1, [32, 38, 92]]];
function skyAt(t) {
  const i = Math.max(1, SKY.findIndex(([p]) => p >= t));
  const [p0, a] = SKY[i - 1];
  const [p1, b] = SKY[i];
  const k = (t - p0) / (p1 - p0);
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(' ')})`;
}

/** t: 0 = południe, 1 = słońce zaszło. */
export const Scene = ({ t = 0, night = false, size = '', children }) => html`
  <div class=${`scene ${size} ${night ? 'night' : ''}`} style=${{ '--sky': night ? 'rgb(32 38 92)' : skyAt(Math.min(1, t)), '--t': t }}>
    ${night ? html`<div class="stars" aria-hidden="true"></div><div class="moon" aria-hidden="true"></div>` : html`<div class="sun" aria-hidden="true"></div>`}
    <svg class="hills" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
      <path class="hill-far" d="M0 100C140 30 320 20 480 80S760 130 900 80S1110 30 1200 80V220H0Z" /><path class="hill-mid" d="M0 150C180 90 380 80 620 140S1020 170 1200 110V220H0Z" /><path class="hill-near" d="M0 190Q280 140 600 180T1200 170V220H0Z" />
    </svg>
    <div class="scene-in">${children}</div>
  </div>`;

/** Odświeża komponent tak długo, jak leci czas; `left()` zwraca milisekundy. */
export function useLeft(left) {
  const [, kick] = useState(0);
  useEffect(() => { const i = setInterval(() => kick((n) => n + 1), 200); return () => clearInterval(i); }, []);
  return left();
}

/** Tyka przez ostatnie 10 sekund. */
export function useTicking(ms, active = true) {
  const s = Math.ceil((ms ?? 1e9) / 1000);
  useEffect(() => { if (active && s <= 10 && s > 0) sfx.tick(); }, [s, active]);
}

// ---------- karta z rolą ----------
/**
 * Karta celowo wygląda tak samo dla wszystkich: ten sam kolor, ten sam układ.
 * Ktoś, kto zerknie z boku, nie pozna po kolorze, kto jest impostorem.
 */
export function RoleCard({ role, who, nameOf, onSeen }) {
  const [open, setOpen] = useState(false);
  const imp = role.kind === 'impostor';
  const w = role.wild && WILD[role.wild.kind];
  const big = imp ? 'Impostor' : role.word;
  const longest = Math.max(...big.split(/[\s-]/).map((x) => x.length));
  const flip = () => { sfx.flip(); setOpen(!open); if (!open) onSeen?.(); };
  return html`<button type="button" class=${`card ${open ? 'open' : ''}`} onClick=${flip} aria-label=${open ? 'Zakryj kartę' : `Karta gracza ${who.nick}. Odkryj`}>
    <span class="card-in">
      <span class="face front" aria-hidden=${open}><${Avatar} id=${who.avatar} size=${132} /><b class="card-name">${who.nick}</b><span class="card-tip"><${Icon} n="eye" /> Dotknij, żeby podejrzeć</span></span>
      <span class="face back" aria-hidden=${!open}>${open && html`
        <span class="card-label">${imp ? 'Nie znasz hasła. Jesteś' : 'Hasło'}</span>
        <b class="card-word" style=${{ '--fit': Math.min(1, 8.2 / longest) }}>${big}</b>
        <span class="card-facts">
          <span><small>Kategoria</small>${role.cat || 'nieznana'}</span>
          ${imp && html`<span><small>${role.hintType === 'emoji' ? 'Emoji' : 'Podpowiedź'}</small><em class=${role.hintType === 'emoji' ? 'emoji' : ''}>${role.hint || 'brak'}</em></span>`}
          ${imp && role.partners.length > 0 && html`<span><small>${role.partners.length > 1 ? 'Wspólnicy' : 'Wspólnik'}</small>${role.partners.map(nameOf).join(', ')}</span>`}
          ${w && html`<span class="card-wild"><small><${Icon} n=${w.icon} size=${16} /> Dzika karta: ${w.name}</small>${w.desc}${role.wild.target && html` <b>${role.wild.kind === 'lawyer' ? 'Klient' : 'Czysta karta'}: ${nameOf(role.wild.target)}</b>`}</span>`}
        </span>
        <span class="card-tip"><${Icon} n="eyeoff" /> Dotknij, żeby zakryć</span>`}</span>
    </span>
  </button>`;
}

// ---------- gracze ----------
export const PlayerPick = ({ players, picked, toggle, disabled, marks = {} }) => html`
  <div class="picks">${players.map((p) => html`<button type="button" key=${p.id} class=${`pick ${picked.includes(p.id) ? 'on' : ''}`} aria-pressed=${picked.includes(p.id)} disabled=${disabled} onClick=${() => { sfx.tap(); toggle(p.id); }}>
    <${Avatar} id=${p.avatar} size=${64} /><span>${p.nick}</span>${marks[p.id] || null}</button>`)}</div>`;

/** Zaznaczanie do `max` graczy; przy jednym kolejne kliknięcie po prostu zmienia wybór. */
export const togglePick = (list, id, max) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-max));

export const AvatarPicker = ({ value, set, taken = [] }) => html`
  <div class="avatars" role="group" aria-label="Wybierz postać">${Object.entries(AVATARS).map(([id, name]) => html`
    <button type="button" key=${id} class=${id === value ? 'on' : ''} aria-label=${name} aria-pressed=${id === value} disabled=${id !== value && taken.includes(id)} onClick=${() => { sfx.tap(); set(id); }}><${Avatar} id=${id} size=${58} /></button>`)}</div>`;

export function SoundBtn() {
  const [on, set] = useState(soundOn());
  return html`<${IconBtn} icon=${on ? 'sound' : 'soundoff'} label=${on ? 'Wycisz dźwięki' : 'Włącz dźwięki'} onClick=${() => { setSound(!on); set(!on); }} />`;
}

/** Nie daje telefonowi zgasnąć w trakcie gry. */
export function useWakeLock() {
  useEffect(() => {
    let lock;
    let dead = false;
    const get = async () => { try { if (document.visibilityState === 'visible' && !dead) lock = await navigator.wakeLock?.request('screen'); } catch { /* nie każda przeglądarka umie */ } };
    get();
    document.addEventListener('visibilitychange', get);
    return () => { dead = true; document.removeEventListener('visibilitychange', get); lock?.release?.().catch(() => {}); };
  }, []);
}
