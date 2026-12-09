// Zasady gry. Czyste funkcje, bez DOM-u i sieci, wspólne dla obu trybów.
import { CATEGORIES, DEFAULT_CATEGORIES, parseCustom } from './words.js';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;

export const WILD = {
  sniper: {
    name: 'Snajper', icon: 'crosshair',
    desc: 'Masz jeden strzał. Trafisz impostora: wygrywacie od razu. Spudłujesz: wygrywa impostor.',
  },
  jester: {
    name: 'Błazen', icon: 'drama',
    desc: 'Znasz hasło, ale masz własny plan: daj się wyrzucić w głosowaniu, a wygrasz tylko ty.',
  },
  mute: {
    name: 'Niemowa', icon: 'mute',
    desc: 'Przez pierwszą połowę dyskusji nie wolno ci mówić. Zostają gesty, miny i emoji.',
  },
  lawyer: {
    name: 'Adwokat', icon: 'scale',
    desc: 'Masz klienta. Jeśli nie wyleci w głosowaniu, dostajesz 2 punkty, nawet gdy to impostor.',
  },
  detective: {
    name: 'Detektyw', icon: 'search',
    desc: 'Sprawdziłeś alibi jednej osoby. Ona na pewno nie jest impostorem.',
  },
  mayor: {
    name: 'Burmistrz', icon: 'landmark',
    desc: 'Twój głos w głosowaniu liczy się podwójnie. Nikt o tym nie wie.',
  },
};

export const DEFAULT_SETTINGS = {
  cats: DEFAULT_CATEGORIES,
  custom: '',
  useCustom: false,
  impostors: 1,
  hint: 'word',        // 'word' | 'emoji' | 'none'
  showCat: true,       // czy impostor zna kategorię
  blind: false,        // impostor dostaje inne hasło i nie wie, kim jest
  wild: false,
  lastChance: true,    // złapany impostor może zgadnąć hasło
  time: 180,           // sekundy dyskusji
  talk: 'voice',       // 'voice' | 'text' (tylko online)
  clueRounds: 2,
};

const clamp = (n, lo, hi, dflt) => (Number.isFinite(+n) ? Math.min(hi, Math.max(lo, Math.round(+n))) : dflt);

/** Przyjmuje cokolwiek (np. z localStorage albo z sieci), oddaje poprawne ustawienia. */
export function cleanSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const d = DEFAULT_SETTINGS;
  const bool = (k) => (typeof s[k] === 'boolean' ? s[k] : d[k]);
  const known = new Set(CATEGORIES.map((c) => c.id));
  return {
    cats: Array.isArray(s.cats) ? [...new Set(s.cats)].filter((id) => known.has(id)) : [...d.cats],
    custom: typeof s.custom === 'string' ? s.custom.slice(0, 8000) : '',
    useCustom: bool('useCustom'),
    impostors: clamp(s.impostors, 1, 3, d.impostors),
    hint: ['word', 'emoji', 'none'].includes(s.hint) ? s.hint : d.hint,
    showCat: bool('showCat'),
    blind: bool('blind'),
    wild: bool('wild'),
    lastChance: bool('lastChance'),
    time: clamp(s.time, 30, 900, d.time),
    talk: s.talk === 'text' ? 'text' : 'voice',
    clueRounds: clamp(s.clueRounds, 1, 3, d.clueRounds),
  };
}

export const maxImpostors = (n) => Math.max(1, Math.min(3, Math.floor(n / 3)));

/** Wszystkie hasła dostępne przy danych ustawieniach. */
export function wordPool(settings) {
  const pool = [];
  for (const c of CATEGORIES) {
    if (settings.cats.includes(c.id)) for (const w of c.words) pool.push({ ...w, cat: c.name, key: `${c.id}|${w.w}` });
  }
  if (settings.useCustom) {
    for (const w of parseCustom(settings.custom)) pool.push({ ...w, cat: 'Własne hasła', key: `custom|${w.w}` });
  }
  return pool;
}

export function settingsProblem(settings) {
  const pool = wordPool(settings);
  if (!pool.length) return settings.useCustom ? 'Wpisz własne hasła albo zaznacz kategorię.' : 'Zaznacz przynajmniej jedną kategorię.';
  if (settings.blind) {
    const perCat = {};
    for (const w of pool) perCat[w.cat] = (perCat[w.cat] || 0) + 1;
    if (Math.min(...Object.values(perCat)) < 2) return 'W trybie w ciemno każda kategoria musi mieć co najmniej 2 hasła.';
  }
  return null;
}

export const pick = (arr, rng = Math.random) => arr[Math.floor(rng() * arr.length)];

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Losuje słowo: najpierw kategorię (żeby duże nie dominowały), potem hasło,
 * którego jeszcze nie było. `used` to tablica kluczy, którą funkcja aktualizuje.
 */
export function drawWord(settings, used = [], rng = Math.random) {
  const pool = wordPool(settings);
  let fresh = pool.filter((w) => !used.includes(w.key));
  if (!fresh.length) {
    const keys = new Set(pool.map((w) => w.key));
    for (let i = used.length - 1; i >= 0; i--) if (keys.has(used[i])) used.splice(i, 1);
    fresh = pool;
  }
  const cat = pick([...new Set(fresh.map((w) => w.cat))], rng);
  const word = pick(fresh.filter((w) => w.cat === cat), rng);
  used.push(word.key);
  const decoy = settings.blind ? pick(pool.filter((w) => w.cat === cat && w.w !== word.w), rng) : null;
  return { word, decoy };
}

/**
 * Kto był impostorem niedawno, ma mniejszą szansę, ale nigdy zerową.
 * Inaczej pod koniec kolejki wszyscy wiedzieliby, na kogo wypadnie.
 */
function pickImpostors(ids, count, history, rng) {
  const left = [...ids];
  const out = [];
  while (out.length < count) {
    const weights = left.map((id) => {
      const ago = history.lastIndexOf(id) === -1 ? Infinity : history.length - history.lastIndexOf(id);
      return ago <= ids.length ? 0.25 + (0.75 * (ago - 1)) / ids.length : 1;
    });
    let r = rng() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < left.length - 1 && (r -= weights[i]) > 0) i++;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}

/**
 * Tworzy rundę.
 * @param ids      identyfikatory graczy
 * @param settings ustawienia po cleanSettings
 * @param memory   { used: string[], impostors: id[] } - pamięć między rundami, modyfikowana
 */
export function createRound(ids, settings, memory, rng = Math.random) {
  if (ids.length < MIN_PLAYERS) throw new Error('Za mało graczy');
  const count = Math.min(settings.impostors, maxImpostors(ids.length));
  const { word, decoy } = drawWord(settings, memory.used, rng);
  const impostors = pickImpostors(ids, count, memory.impostors, rng);
  memory.impostors.push(...impostors);

  let wild = null;
  if (settings.wild) {
    const innocents = ids.filter((id) => !impostors.includes(id));
    const owner = pick(innocents, rng);
    const kind = pick(Object.keys(WILD), rng);
    wild = { owner, kind };
    if (kind === 'lawyer') wild.target = pick(ids.filter((id) => id !== owner), rng);
    if (kind === 'detective') wild.target = pick(innocents.filter((id) => id !== owner), rng);
    if (kind === 'detective' && !wild.target) wild = { owner, kind: 'mayor' };
  }
  return {
    ids: [...ids],
    order: shuffle(ids, rng),
    word, decoy, impostors, wild,
    blind: settings.blind,
    hint: settings.hint,
    showCat: settings.showCat,
  };
}

/** To, co wolno zobaczyć jednemu graczowi. Tylko to trafia na jego telefon. */
export function roleFor(round, id) {
  if (!round.ids.includes(id)) return null;
  const imp = round.impostors.includes(id);
  if (imp && round.blind) return { kind: 'word', word: round.decoy.w, cat: round.word.cat };
  if (imp) {
    const hint = round.hint === 'emoji' ? round.word.e : round.hint === 'word' ? round.word.h : '';
    return {
      kind: 'impostor',
      hint: hint || null,
      hintType: hint ? round.hint : 'none',
      cat: round.showCat ? round.word.cat : null,
      partners: round.impostors.filter((x) => x !== id),
    };
  }
  const role = { kind: 'word', word: round.word.w, cat: round.word.cat };
  if (round.wild?.owner === id) role.wild = { kind: round.wild.kind, target: round.wild.target ?? null };
  return role;
}

/**
 * Liczy głosy. Każdy wskazuje tylu graczy, ilu jest impostorów.
 * Remis na granicy oznacza, że nikt z remisujących nie odpada.
 * @param votes { [voterId]: id[] }
 */
export function tally(round, votes) {
  const count = Object.fromEntries(round.ids.map((id) => [id, 0]));
  for (const [voter, targets] of Object.entries(votes)) {
    const weight = round.wild?.kind === 'mayor' && round.wild.owner === voter ? 2 : 1;
    for (const t of targets) if (t in count) count[t] += weight;
  }
  const k = round.impostors.length;
  const sorted = Object.values(count).sort((a, b) => b - a);
  const edge = sorted[k - 1];
  const atOrAbove = sorted.filter((v) => v >= edge).length;
  const out = round.ids.filter((id) => count[id] > 0 && (count[id] > edge || (count[id] === edge && atOrAbove <= k)));
  return { count, out };
}

/** Czy po głosowaniu impostor ma prawo do ostatniej szansy. */
export function needsGuess(round, out, lastChance) {
  const jesterOut = round.wild?.kind === 'jester' && out.includes(round.wild.owner);
  return lastChance && !jesterOut && round.impostors.every((id) => out.includes(id));
}

const strip = (s) => String(s).toLocaleLowerCase('pl').replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Porównuje strzał z hasłem: bez wielkości liter, ogonków i z tolerancją na literówki. */
export function guessMatches(guess, word) {
  const g = strip(guess);
  const w = strip(word);
  if (!g || !w) return false;
  if (g === w) return true;
  // "Lewandowski" zamiast "Robert Lewandowski" też się liczy.
  const parts = String(word).split(/\s+/).map(strip);
  if (parts.length === 2 && parts[1].length >= 5 && g === parts[1]) return true;
  if (/\d/.test(w)) return false;
  return distance(g, w) <= (w.length >= 10 ? 2 : w.length >= 5 ? 1 : 0);
}

/** Czy w skojarzeniu ktoś po prostu podał hasło. */
export const leaksWord = (text, word) => {
  const w = strip(word);
  return w.length >= 3 && strip(text).includes(w);
};

/**
 * Rozstrzyga rundę i rozdaje punkty.
 * @param end { out: id[], guessed?: id|null, shot?: {by,target}, votes?: {} }
 */
export function settle(round, { out = [], guessed = null, shot = null, votes = null }) {
  const imp = new Set(round.impostors);
  const crew = round.ids.filter((id) => !imp.has(id));
  const pts = Object.fromEntries(round.ids.map((id) => [id, 0]));
  const wild = round.wild;
  let winner;
  let reason;

  if (shot) {
    const hit = imp.has(shot.target);
    winner = hit ? 'crew' : 'impostor';
    reason = hit ? 'shot-hit' : 'shot-miss';
    if (hit) { crew.forEach((id) => { pts[id] += 1; }); pts[shot.by] += 2; }
    else round.impostors.forEach((id) => { pts[id] += 3; });
  } else if (wild?.kind === 'jester' && out.includes(wild.owner)) {
    winner = 'jester';
    reason = 'jester';
    pts[wild.owner] += 4;
  } else {
    const free = round.impostors.filter((id) => !out.includes(id));
    if (free.length) {
      winner = 'impostor';
      reason = out.length ? 'wrong' : 'tie';
      if (free.length < round.impostors.length) reason = 'partial';
      free.forEach((id) => { pts[id] += 3; });
    } else if (guessed) {
      winner = 'impostor';
      reason = 'guessed';
      round.impostors.forEach((id) => { pts[id] += 2; });
    } else {
      winner = 'crew';
      reason = 'caught';
      crew.forEach((id) => { pts[id] += 1; });
      if (votes) crew.forEach((id) => { if ((votes[id] || []).some((t) => imp.has(t))) pts[id] += 1; });
      if (wild?.kind === 'mute') pts[wild.owner] += 1;
    }
  }
  if (wild?.kind === 'lawyer' && !out.includes(wild.target)) pts[wild.owner] += 2;
  return { winner, reason, pts };
}

/** Emoji (i nic poza nimi) - jedyne, co może pisać Niemowa. */
export const emojiOnly = (s) => {
  const t = s.replace(/\s/g, '');
  return t.length > 0 && /^(?:\p{Extended_Pictographic}|\p{Emoji_Component}|\p{Regional_Indicator}|‍|️)+$/u.test(t) && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(t);
};
