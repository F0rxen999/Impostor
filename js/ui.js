// Klocki wspólne dla obu trybów.
import { html, useState, useEffect, useRef } from '../vendor/preact-htm.js';
import { Icon } from './icons.js';
import { Avatar } from './art.js';
import { isCalm, setMotion, systemCalm } from './motion.js';
import { store } from './store.js';
export { Scene } from './sky.js';
import { WILD } from './engine.js';
import { AVATARS } from './avatars.js';
import { sfx, soundOn, setSound, buzzOn, setBuzz } from './sound.js';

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
  <button type="button" class=${`iconbtn ${cls}`} aria-label=${badge ? `${label}, nowe: ${badge}` : label} title=${label} onClick=${onClick} ...${rest}><${Icon} n=${icon} />${badge ? html`<b class="badge" aria-hidden="true">${badge}</b>` : null}</button>`;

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

/** Zamyka okienko, w którym siedzi kliknięty element, razem z animacją wyjścia. */
export const dismiss = (e) => e.currentTarget.closest('dialog').dispatchEvent(new Event('cancel', { cancelable: true }));

/** Okienko na natywnym <dialog>: fokus, Esc i czytniki ekranu działają same. */
export function Sheet({ title, close, children, cls = '' }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  const leave = () => {
    if (isCalm()) { close(); return; }
    if (ref.current.classList.contains('leaving')) return;
    ref.current.classList.add('leaving');
    setTimeout(close, 190);
  };
  // Zamyka kliknięcie w tło, ale nie przeciągnięcie palcem z wnętrza okienka na tło.
  const outside = useRef(false);
  return html`<dialog ref=${ref} class=${`sheet ${cls}`} aria-label=${title} onCancel=${(e) => { e.preventDefault(); leave(); }} onPointerDown=${(e) => { outside.current = e.target === ref.current; }} onClick=${(e) => { if (outside.current && e.target === ref.current) leave(); }}>
    <div class="sheet-in"><header><h2>${title}</h2><${IconBtn} icon="x" label="Zamknij" onClick=${leave} /></header>${children}</div>
  </dialog>`;
}

export const Confirm = ({ title, text, yes, no = 'Wróć', onYes, close, danger = true }) => html`
  <${Sheet} title=${title} close=${close}><p>${text}</p>
    <div class="actions"><${Btn} kind=${danger ? 'danger' : 'main'} onClick=${() => { close(); onYes(); }}>${yes}<//><${Btn} kind="ghost" onClick=${dismiss}>${no}<//></div>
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

// ---------- czas ----------
/** Odświeża komponent dokładnie wtedy, gdy zmienia się sekunda na zegarze; `left()` zwraca milisekundy. */
export function useLeft(left) {
  const [, kick] = useState(0);
  const fn = useRef();
  fn.current = left;
  useEffect(() => {
    let id;
    const next = () => { id = setTimeout(() => { kick((n) => n + 1); next(); }, ((fn.current() || 0) % 1000 || 1000) + 8); };
    next();
    return () => clearTimeout(id);
  }, []);
  return left();
}

/** Tyka przez ostatnie 10 sekund. */
export function useTicking(ms, active = true) {
  const s = Math.ceil((ms ?? 1e9) / 1000);
  useEffect(() => { if (active && s <= 10 && s > 0) (s <= 3 ? sfx.warn : sfx.tick)(); }, [s, active]);
}

/** Liczba, która dolicza się na oczach. */
export function CountUp({ from, to, wait = 0 }) {
  const [n, set] = useState(isCalm() ? to : from);
  useEffect(() => {
    if (isCalm() || from === to) { set(to); return undefined; }
    let raf;
    const start = performance.now() + wait;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - start) / 700));
      set(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [from, to]);
  return n;
}

// ---------- konfetti ----------
const CONFETTI = ['#ec7746', '#efc05c', '#f6f1e6', '#a8c5b9', '#eab8a0', '#7fb38f'];
/** Garść kolorowych papierków na koniec meczu. Same animacje CSS, po 4 sekundach znikają. */
export function Confetti({ n = 42 }) {
  const [bits] = useState(() => Array.from({ length: n }, (_, i) => ({
    '--x': `${(Math.random() * 100).toFixed(1)}vw`, '--d': `${(Math.random() * 0.9).toFixed(2)}s`, '--t': `${(2.2 + Math.random() * 1.6).toFixed(2)}s`,
    '--r': `${Math.round(360 + Math.random() * 720) * (i % 2 ? 1 : -1)}deg`, '--s': `${(Math.random() * 40 - 20).toFixed(0)}vw`, background: CONFETTI[i % CONFETTI.length],
  })));
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 4800); return () => clearTimeout(t); }, []);
  return on && html`<div class="confetti" aria-hidden="true">${bits.map((st, i) => html`<i key=${i} style=${st}></i>`)}</div>`;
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
  // Bez aria-label: czytnik ekranu ma przeczytać to, co widać na odkrytej stronie, łącznie z hasłem.
  return html`<button type="button" class=${`card ${open ? 'open' : ''}`} onClick=${flip} aria-pressed=${open}>
    <span class="card-in">
      <span class="face front" aria-hidden=${open}><${Avatar} id=${who.avatar} size=${132} /><b class="card-name">${who.nick}</b><span class="card-tip"><${Icon} n="eye" /> Dotknij, żeby podejrzeć</span></span>
      <span class="face back" aria-hidden=${!open}>${open && html`
        <span class="card-label">${imp ? 'Nie znasz hasła. Jesteś' : 'Hasło'}</span>
        <b class="card-word" style=${{ '--fit': Math.min(1, 8.2 / longest) }}>${big}</b>
        <span class="card-facts">
          <span><small>Kategoria</small>${role.cat || 'nieznana'}</span>
          ${imp && html`<span><small>${role.hintType === 'emoji' ? 'Emoji' : 'Podpowiedź'}</small><em class=${role.hintType === 'emoji' ? 'emoji' : ''}>${role.hint || 'brak'}</em></span>`}
          ${imp && role.emoji && html`<span><small>Emoji</small><em class="emoji">${role.emoji}</em></span>`}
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

/** Dźwięk, ruch i odrzucone hasła, czyli ustawienia tego urządzenia, a nie zasad gry. */
export function OptionsBtn() {
  const [open, setOpen] = useState(false);
  const [, kick] = useState(0);
  const on = (fn) => (v) => { fn(v); kick((n) => n + 1); };
  const blocked = store.get('blocked', []);
  return html`<${IconBtn} icon="gear" label="Opcje" onClick=${() => setOpen(true)} />${open && html`<${Sheet} title="Opcje" close=${() => setOpen(false)}>
    <div><${Switch} label="Dźwięki" on=${soundOn()} set=${on(setSound)} />
    ${'vibrate' in navigator && html`<${Switch} label="Wibracje" on=${buzzOn()} set=${on(setBuzz)} />`}
    <${Switch} label="Animacje" note=${systemCalm() ? 'Twój system ma je wyłączone, ale tu możesz je włączyć' : null} on=${!isCalm()} set=${on(setMotion)} />
    <div class="row"><span class="row-text"><b>Odrzucone hasła</b><small>${blocked.length ? `${count(blocked.length, 'hasło', 'hasła', 'haseł')} już nie wypadnie` : 'Kciuk w dół po rundzie usuwa hasło z losowania'}</small></span>${blocked.length > 0 && html`<button type="button" class="chipbtn" onClick=${() => { store.set('blocked', []); dispatchEvent(new Event('impostor-unblock')); kick((n) => n + 1); toast('Hasła wróciły do gry'); }}>Przywróć</button>`}</div></div>
    <div class="actions"><${Btn} onClick=${dismiss}>Gotowe<//></div><//>`}`;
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
