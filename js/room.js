// Pokój online. Działa wyłącznie u gospodarza i jest jedynym źródłem prawdy:
// gracze wysyłają akcje, a dostają z powrotem gotowy widok, w którym nie ma cudzych ról.
// Klasa nie wie nic o sieci ani o DOM-ie, więc da się ją testować w Node.
import {
  MAX_PLAYERS, MIN_PLAYERS, DEFAULT_SETTINGS, cleanSettings, settingsProblem, createRound, roleFor,
  tally, needsGuess, settle, addStats, matchOver, podium, guessMatches, leaksWord, emojiOnly, maxImpostors,
} from './engine.js';
import { parseCustom } from './words.js';
import { AVATAR_IDS } from './avatars.js';

export const REACTIONS = ['😂', '🤨', '🐑', '🦊', '👏', '💀'];

const MS = {
  deal: 90_000, turn: 45_000, vote: 60_000, guess: 45_000,
  grace: 15_000,      // tyle czekamy na kogoś, komu zerwało połączenie
  lobbyGone: 120_000, // po tylu znika z listy w lobby
};

const MAX_BLOCKED = 500;

const cleanText = (s, max) => String(s ?? '').replace(/[\u0000-\u001f‪-‮⁦-⁩]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim();
export const cleanNick = (s) => cleanText(s, 14);

export class Room {
  constructor({ code, now = Date.now, rng = Math.random, onChange = () => {}, onEvent = () => {} }) {
    Object.assign(this, { code, now, rng, onChange, onEvent });
    this.players = [];
    this.banned = [];
    this.bannedHash = [];
    this.settings = cleanSettings(DEFAULT_SETTINGS);
    this.memory = { used: [], blocked: [], impostors: [] };
    this.match = { rounds: 0, stats: {}, over: false };
    this.phase = 'lobby';
    this.deadline = null;
    this.total = 0;
    this.round = null;
    this.g = null;         // stan bieżącej rundy
    this.roundNo = 0;
    this.chat = [];
    this.seq = 1;
  }

  // ---------- gracze ----------

  get(id) { return this.players.find((p) => p.id === id); }
  get hostId() { return this.players[0]?.id; }

  uniqueNick(raw, exceptId) {
    const base = cleanNick(raw) || 'Owca';
    const taken = new Set(this.players.filter((p) => p.id !== exceptId).map((p) => p.nick.toLocaleLowerCase('pl')));
    let nick = base;
    for (let i = 2; taken.has(nick.toLocaleLowerCase('pl')); i++) nick = `${base.slice(0, 11)} ${i}`;
    return nick;
  }

  uniqueAvatar(wanted, exceptId) {
    const taken = new Set(this.players.filter((p) => p.id !== exceptId).map((p) => p.avatar));
    if (AVATAR_IDS.includes(wanted) && !taken.has(wanted)) return wanted;
    return AVATAR_IDS.find((a) => !taken.has(a)) || AVATAR_IDS[0];
  }

  /**
   * Nowy gracz albo powrót kogoś, kogo rozłączyło (poznajemy go po tajnym tokenie).
   * `hash` to skrót tokenu: po przejęciu pokoju nowy gospodarz zna tylko skróty, nie same tokeny.
   */
  join(token, nick, avatar, hash) {
    if (typeof token !== 'string' || token.length < 8 || token.length > 64) return { error: 'bad' };
    if (this.banned.includes(token) || (hash && this.bannedHash.includes(hash))) return { error: 'kicked' };
    let p = this.players.find((x) => x.token === token || (hash && !x.token && x.hash === hash));
    if (p && hash) Object.assign(p, { token, hash });
    if (!p) {
      if (this.players.length >= MAX_PLAYERS) return { error: 'full' };
      p = { id: `p${this.seq++}`, token, hash, nick: this.uniqueNick(nick), avatar: this.uniqueAvatar(avatar), score: 0, online: true, offAt: 0, left: false };
      this.players.push(p);
      if (this.players.length > 1) this.say(`${p.nick} wchodzi do pokoju`);
    } else {
      if (p.left) this.say(`${p.nick} wraca`);
      Object.assign(p, { online: true, left: false });
    }
    this.changed();
    return { id: p.id };
  }

  setOffline(id) {
    const p = this.get(id);
    if (!p || !p.online) return;
    p.online = false;
    p.offAt = this.now();
    this.changed();
  }

  leave(id) {
    const p = this.get(id);
    if (!p) return;
    this.say(`${p.nick} wychodzi`);
    if (this.phase === 'lobby') this.players = this.players.filter((x) => x !== p);
    else Object.assign(p, { online: false, left: true, offAt: this.now() });
    this.changed();
  }

  kick(id) {
    const p = this.get(id);
    if (!p || id === this.hostId) return;
    this.banned.push(p.token);
    if (p.hash) this.bannedHash.push(p.hash);
    this.leave(id);
  }

  say(text) { this.pushChat({ sys: true, text }); }
  pushChat(m) {
    this.chat.push({ n: (this.chat.at(-1)?.n || 0) + 1, ...m });
    if (this.chat.length > 60) this.chat.shift();
  }

  /** Uczestnicy rundy, na których jeszcze warto czekać. */
  waiting() {
    const t = this.now();
    return (this.round?.ids || []).filter((id) => {
      const p = this.get(id);
      return p && !p.left && (p.online || t - p.offAt < MS.grace);
    });
  }

  // ---------- przebieg gry ----------

  setPhase(phase, ms = 0) {
    this.phase = phase;
    this.total = ms;
    this.deadline = ms ? this.now() + ms : null;
  }

  startProblem() {
    const n = this.players.filter((p) => p.online).length;
    if (n < MIN_PLAYERS) return `Potrzeba co najmniej ${MIN_PLAYERS} graczy.`;
    return settingsProblem(this.settings);
  }

  start() {
    if (this.startProblem()) return;
    this.closeRound();
    this.players = this.players.filter((p) => !p.left);
    const ids = this.players.filter((p) => p.online).map((p) => p.id);
    this.round = createRound(ids, this.settings, this.memory, this.rng);
    this.roundNo++;
    this.g = { ready: [], clues: [], turn: 0, wants: [], votes: {}, guesses: {}, out: [], count: null, shot: null, result: null, rates: {} };
    this.setPhase('deal', MS.deal);
  }

  resetMatch() {
    this.match = { rounds: 0, stats: {}, over: false };
    this.players.forEach((p) => { p.score = 0; });
  }

  /** Sprzątanie po wyniku: oceny hasła i ewentualny koniec meczu. */
  closeRound() {
    const rates = Object.values(this.g?.rates || {});
    const key = this.round?.word.key;
    if (key && rates.reduce((a, b) => a + b, 0) < 0 && !this.memory.blocked.includes(key)) this.memory.blocked.push(key);
    if (this.g) this.g.rates = {};
    if (this.match.over) this.resetMatch();
  }

  toClues() {
    if (this.settings.talk !== 'text') return this.toTalk();
    this.g.turn = 0;
    this.setPhase('clues', MS.turn);
    this.skipAbsent();
  }

  get turnId() {
    const { order } = this.round;
    return this.g.turn < order.length * this.settings.clueRounds ? order[this.g.turn % order.length] : null;
  }

  skipAbsent() {
    const here = this.waiting();
    while (this.turnId && !here.includes(this.turnId)) this.g.turn++;
    if (!this.turnId) this.toTalk();
  }

  nextTurn() {
    this.g.turn++;
    this.setPhase('clues', MS.turn);
    this.skipAbsent();
  }

  toTalk() { this.setPhase('talk', this.settings.time * 1000); }

  toVote() { this.setPhase('vote', MS.vote); }

  endVote() {
    const { out, count } = tally(this.round, this.g.votes);
    Object.assign(this.g, { out, count });
    if (needsGuess(this.round, out, this.settings.lastChance) && this.guessers().length) this.setPhase('guess', MS.guess);
    else this.finish();
  }

  guessers() { const w = this.waiting(); return this.round.impostors.filter((id) => w.includes(id)); }

  finish() {
    const g = this.g;
    const guessed = Object.keys(g.guesses).find((id) => g.guesses[id].ok) || null;
    g.result = settle(this.round, { out: g.out, guessed, shot: g.shot, votes: g.votes });
    for (const [id, pts] of Object.entries(g.result.pts)) { const p = this.get(id); if (p) p.score += pts; }
    addStats(this.match.stats, this.round, { out: g.out, guessed, shot: g.shot, votes: g.shot ? {} : g.votes });
    this.match.rounds++;
    this.match.over = matchOver(this.settings, this.players.filter((p) => !p.left).map((p) => p.score), this.match.rounds);
    this.setPhase('result');
  }

  toLobby(note) {
    this.closeRound();
    this.round = null;
    this.g = null;
    this.players = this.players.filter((p) => !p.left);
    this.setPhase('lobby');
    if (note) { this.say(note); this.onEvent({ t: 'note', text: note }); }
  }

  /** Sprawdza, czy można przejść dalej. Wołane po każdej zmianie i co tyknięcie zegara. */
  progress() {
    if (!this.round || this.idle) return false;
    const before = `${this.phase}/${this.g.turn}`;
    const stay = this.round.ids.filter((id) => this.get(id) && !this.get(id).left);
    if (!this.round.impostors.some((id) => stay.includes(id))) { this.toLobby('Impostor uciekł z gry, runda anulowana.'); return true; }
    if (stay.length < MIN_PLAYERS) { this.toLobby('Zostało za mało graczy, runda anulowana.'); return true; }

    const here = this.waiting();
    const late = this.deadline !== null && this.now() >= this.deadline;
    const all = (done) => here.length > 0 && here.every(done);
    if (this.phase === 'deal' && (late || all((id) => this.g.ready.includes(id)))) this.toClues();
    else if (this.phase === 'clues' && late) this.nextTurn();
    else if (this.phase === 'clues') this.skipAbsent();
    else if (this.phase === 'talk' && (late || this.g.wants.filter((id) => here.includes(id)).length > here.length / 2)) this.toVote();
    else if (this.phase === 'vote' && (late || all((id) => id in this.g.votes))) this.endVote();
    else if (this.phase === 'guess' && (late || this.guessers().every((id) => id in this.g.guesses))) this.finish();
    return before !== `${this.phase}/${this.g?.turn}`;
  }

  tick() {
    let dirty = this.progress();
    if (this.phase === 'lobby') {
      const t = this.now();
      const n = this.players.length;
      this.players = this.players.filter((p, i) => i === 0 || p.online || t - p.offAt < MS.lobbyGone);
      dirty ||= n !== this.players.length;
    }
    if (dirty) this.onChange();
  }

  changed() {
    this.progress();
    this.onChange();
  }

  /** Między rundami: nic się nie liczy, można gadać i zmieniać ustawienia. */
  get idle() { return ['lobby', 'result', 'podium'].includes(this.phase); }

  isMutedNow(id) {
    return this.phase === 'talk' && this.round?.wild?.kind === 'mute' && this.round.wild.owner === id
      && this.deadline - this.now() > this.total / 2;
  }

  canChat(id) {
    if (this.idle) return true;
    return this.phase === 'talk' && this.round.ids.includes(id);
  }

  // ---------- akcje graczy ----------

  /** Zwraca tekst błędu do pokazania graczowi albo undefined. */
  act(id, m) {
    const p = this.get(id);
    if (!p || !m || typeof m !== 'object') return undefined;
    const host = id === this.hostId;
    const g = this.g;
    const playing = !!this.round?.ids.includes(id);
    const myWord = playing ? roleFor(this.round, id).word : null;

    switch (m.t) {
      case 'profile':
        if (this.phase !== 'lobby') return undefined;
        if (m.nick !== undefined) p.nick = this.uniqueNick(m.nick, id);
        if (m.avatar !== undefined) p.avatar = this.uniqueAvatar(m.avatar, id);
        break;
      case 'chat': {
        const text = cleanText(m.text, 160);
        if (!text || !this.canChat(id)) return undefined;
        if (this.now() - (p.chatAt || 0) < 500) return 'Wolniej, wszyscy zdążą przeczytać.';
        if (this.isMutedNow(id) && !emojiOnly(text)) return 'Jesteś Niemową: do połowy czasu piszesz tylko emoji.';
        if (this.phase === 'talk' && myWord && leaksWord(text, myWord)) return 'Nie zdradzaj hasła na czacie.';
        p.chatAt = this.now();
        this.pushChat({ from: id, nick: p.nick, avatar: p.avatar, text });
        break;
      }
      case 'react':
        if (!REACTIONS.includes(m.e) || this.now() - (p.reactAt || 0) < 250) return undefined;
        p.reactAt = this.now();
        this.onEvent({ t: 'fx', nick: p.nick, e: m.e });
        if (!this.canChat(id)) return undefined;
        // Seria reakcji jednej osoby to jeden dymek, żeby nie zalać czatu.
        if (this.chat.at(-1)?.react && this.chat.at(-1).from === id && [...this.chat.at(-1).text].length < 8) {
          const last = this.chat.pop();
          this.pushChat({ ...last, n: last.n + 1, text: last.text + m.e });
        } else this.pushChat({ from: id, nick: p.nick, avatar: p.avatar, text: m.e, react: true });
        break;
      case 'ready':
        if (this.phase !== 'deal' || !playing || g.ready.includes(id)) return undefined;
        g.ready.push(id);
        break;
      case 'clue': {
        const text = cleanText(m.text, 40);
        if (this.phase !== 'clues' || this.turnId !== id || !text) return undefined;
        if (myWord && leaksWord(text, myWord)) return 'To zdradza hasło. Wymyśl skojarzenie.';
        const first = g.turn < this.round.order.length;
        if (first && this.round.wild?.kind === 'mute' && this.round.wild.owner === id && !emojiOnly(text)) return 'Jesteś Niemową: pierwsze skojarzenie podaj samymi emoji.';
        g.clues.push({ id, text, r: Math.floor(g.turn / this.round.order.length) });
        this.nextTurn();
        break;
      }
      case 'rate':
        if (this.phase !== 'result' || !playing || ![1, -1].includes(m.v)) return undefined;
        if (g.rates[id] === m.v) delete g.rates[id]; else g.rates[id] = m.v;
        break;
      case 'want':
        if (this.phase !== 'talk' || !playing) return undefined;
        g.wants = g.wants.includes(id) ? g.wants.filter((x) => x !== id) : [...g.wants, id];
        break;
      case 'vote': {
        if (this.phase !== 'vote' || !playing || id in g.votes || !Array.isArray(m.ids)) return undefined;
        const ids = [...new Set(m.ids)].filter((x) => x !== id && this.round.ids.includes(x));
        g.votes[id] = ids.slice(0, this.round.impostors.length);
        break;
      }
      case 'guess': {
        const text = cleanText(m.text, 40);
        if (this.phase !== 'guess' || !this.round.impostors.includes(id) || id in g.guesses || !text) return undefined;
        g.guesses[id] = { text, ok: guessMatches(text, this.round.word.w) };
        break;
      }
      case 'shoot':
        if (!['clues', 'talk'].includes(this.phase) || this.round.wild?.kind !== 'sniper' || this.round.wild.owner !== id) return undefined;
        if (m.id === id || !this.round.ids.includes(m.id)) return undefined;
        g.shot = { by: id, target: m.id };
        this.finish();
        break;
      default:
        if (!host) return undefined;
        return this.hostAct(m);
    }
    this.changed();
    return undefined;
  }

  hostAct(m) {
    switch (m.t) {
      case 'settings':
        if (!this.idle) return undefined;
        this.settings = cleanSettings({ ...this.settings, ...m.settings });
        break;
      case 'start': {
        if (!this.idle) return undefined;
        const problem = this.startProblem();
        if (problem) return problem;
        this.start();
        break;
      }
      case 'lobby':
        if (this.phase === 'lobby') return undefined;
        this.toLobby(this.idle ? null : 'Gospodarz przerwał rundę.');
        break;
      case 'podium':
        if (this.phase !== 'result' || !this.match.over) return undefined;
        this.setPhase('podium');
        break;
      case 'skip':
        if (this.phase === 'deal') this.toClues();
        else if (this.phase === 'clues') this.nextTurn();
        else if (this.phase === 'talk') this.toVote();
        else if (this.phase === 'vote') this.endVote();
        else if (this.phase === 'guess') this.finish();
        else return undefined;
        break;
      case 'more':
        if (this.phase !== 'talk') return undefined;
        this.deadline += 60_000;
        this.total = Math.max(this.total, this.deadline - this.now());
        break;
      case 'kick': this.kick(m.id); return undefined;
      case 'reset':
        if (this.phase !== 'lobby') return undefined;
        this.resetMatch();
        break;
      default: return undefined;
    }
    this.changed();
    return undefined;
  }

  // ---------- widok dla jednego gracza ----------

  view(id) {
    const { g, round, phase, settings } = this;
    const { custom, ...openSettings } = settings;
    const v = {
      code: this.code,
      phase,
      me: id,
      host: this.hostId,
      roundNo: this.roundNo,
      players: this.players.filter((p) => !p.left || round?.ids.includes(p.id)).map((p) => ({
        id: p.id, nick: p.nick, avatar: p.avatar, score: p.score, online: p.online, playing: !!round?.ids.includes(p.id),
      })),
      settings: { ...openSettings, customCount: parseCustom(custom).length },
      chat: this.chat,
      canChat: this.canChat(id),
      left: this.deadline === null ? null : Math.max(0, this.deadline - this.now()),
      total: this.total,
      match: { rounds: this.match.rounds, over: this.match.over },
    };
    if (id === this.hostId) {
      v.settings.custom = custom;
      v.problem = this.startProblem();
    }
    if (!round) return v;

    v.role = phase === 'podium' ? null : roleFor(round, id);
    v.order = round.order;
    v.impCount = round.impostors.length;
    v.clues = g.clues;
    v.ready = g.ready;
    if (phase === 'clues') { v.turn = this.turnId; v.clueRound = Math.floor(g.turn / round.order.length) + 1; }
    if (phase === 'talk') { v.wants = g.wants; v.need = Math.floor(this.waiting().length / 2) + 1; }
    if (phase === 'vote') { v.voted = Object.keys(g.votes); v.myVote = g.votes[id] || null; }
    if (phase === 'guess') {
      v.out = g.out;
      v.guessers = round.impostors;
      v.guessed = Object.keys(g.guesses);
      v.mustGuess = round.impostors.includes(id) && !(id in g.guesses);
    }
    if (phase === 'podium') v.podium = podium(this.players.filter((p) => !p.left), this.match.stats);
    if (phase === 'result') {
      const rates = Object.values(g.rates);
      v.rates = { up: rates.filter((r) => r > 0).length, down: rates.filter((r) => r < 0).length, mine: g.rates[id] || 0 };
      v.result = {
        ...g.result, out: g.out, count: g.count, votes: g.votes, shot: g.shot, guesses: g.guesses,
        word: round.word, decoy: round.decoy, impostors: round.impostors, wild: round.wild,
      };
    }
    return v;
  }

  // ---------- zapis, żeby przeładowanie strony nie zabiło gry ----------

  snapshot() {
    const { code, players, banned, bannedHash, settings, memory, match, phase, round, g, roundNo, chat, seq, total } = this;
    return JSON.parse(JSON.stringify({ code, players, banned, bannedHash, settings, memory, match, phase, round, g, roundNo, chat, seq, total, left: this.deadline === null ? null : this.deadline - this.now() }));
  }

  /** Dorzuca odrzucone hasła gracza do wspólnej listy ekipy. */
  addBlocked(keys) {
    if (!Array.isArray(keys)) return;
    const have = new Set(this.memory.blocked);
    for (const k of keys.slice(0, MAX_BLOCKED)) {
      if (typeof k === 'string' && k.length <= 80 && !have.has(k)) { have.add(k); this.memory.blocked.push(k); }
    }
    if (this.memory.blocked.length > MAX_BLOCKED) this.memory.blocked.splice(0, this.memory.blocked.length - MAX_BLOCKED);
  }

  /**
   * Spadek dla następcy: to, co przeżyje zniknięcie gospodarza. Dostaje go każdy gracz,
   * więc nie ma tu tokenów (tylko ich skróty) ani niczego z bieżącej rundy.
   * Działa tylko między rundami: w trakcie rundy `memory` zna już hasło i impostorów.
   */
  heir() {
    if (!this.idle) return null;
    const players = this.players.filter((p) => !p.left && p.hash).map(({ id, hash, nick, avatar, score }) => ({ id, hash, nick, avatar, score }));
    const { used, blocked, impostors, starters = [] } = this.memory;
    return JSON.parse(JSON.stringify({
      // Bez własnych haseł: to przyszłe hasła, a spadek widzi każdy gracz.
      players, bannedHash: this.bannedHash, settings: { ...this.settings, custom: '', useCustom: false }, match: this.match, roundNo: this.roundNo, seq: this.seq,
      memory: { used: used.slice(-200), blocked, impostors: impostors.slice(-36), starters: starters.slice(-24) },
    }));
  }

  /** Nowy gospodarz odtwarza pokój ze spadku. Wszyscy oprócz niego są rozłączeni, dopóki nie wrócą. */
  inherit(h, token, hash, note) {
    const t = this.now();
    const players = (Array.isArray(h.players) ? h.players : []).slice(0, MAX_PLAYERS)
      .filter((p) => p && typeof p.id === 'string' && typeof p.hash === 'string')
      .map((p) => ({ id: p.id, hash: p.hash, token: null, nick: cleanNick(p.nick) || 'Owca', avatar: AVATAR_IDS.includes(p.avatar) ? p.avatar : AVATAR_IDS[0], score: Math.max(0, +p.score || 0), online: false, offAt: t, left: false }));
    const me = players.findIndex((p) => p.hash === hash);
    if (me > 0) players.unshift(...players.splice(me, 1));
    this.players = players;
    this.bannedHash = Array.isArray(h.bannedHash) ? h.bannedHash.filter((x) => typeof x === 'string') : [];
    this.settings = cleanSettings(h.settings);
    const m = h.memory || {};
    const strings = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []);
    this.memory = { used: strings(m.used), blocked: [], impostors: strings(m.impostors), starters: strings(m.starters) };
    this.addBlocked(m.blocked);
    const match = h.match || {};
    this.match = { rounds: Math.max(0, +match.rounds || 0), stats: match.stats && typeof match.stats === 'object' ? match.stats : {}, over: !!match.over };
    this.roundNo = Math.max(0, +h.roundNo || 0);
    this.seq = Math.max(+h.seq || 1, ...players.map((p) => +p.id.slice(1) + 1 || 1));
    if (me === -1) this.players.unshift({ id: `p${this.seq++}`, hash, token, nick: 'Owca', avatar: AVATAR_IDS[0], score: 0, online: false, offAt: t, left: false });
    Object.assign(this.players[0], { token, online: true });
    if (this.match.over) this.resetMatch();
    if (note) this.say(note);
    return this;
  }

  restore(s) {
    const { left, ...rest } = s;
    Object.assign(this, rest);
    // Pokój zapisany przez starszą wersję gry.
    this.settings = cleanSettings(this.settings);
    this.memory.blocked ||= [];
    this.bannedHash ||= [];
    if (this.g) this.g.rates ||= {};
    this.deadline = left === null ? null : this.now() + Math.max(left, 5000);
    this.players.forEach((p, i) => { p.online = i === 0; p.offAt = this.now(); });
    return this;
  }
}

export { maxImpostors };
