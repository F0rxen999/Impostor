// Spina pokój z siecią. Ekran dostaje jeden interfejs: { view, status, act(), leave() },
// niezależnie od tego, czy patrzy gospodarz, zwykły gracz, czy telewizor.
//
// Przejęcie pokoju: gospodarz co jakiś czas rozsyła graczom „spadek” (pokój bez bieżącej rundy,
// bez tokenów, z kodem nowego pokoju). Gdy gospodarz zniknie na dłużej, pierwszy w kolejce gracz
// otwiera nowy pokój pod tym kodem, a reszta do niego przechodzi z punktami i ustawieniami.
import { Room } from './room.js';
import { HostNet, ClientNet, makeCode, randomId, hashToken } from './net.js';
import { store } from './store.js';

const ROOM_TTL = 3 * 60 * 60 * 1000;
/** Po tylu sekundach bez gospodarza pokój przejmuje następca. */
const takeoverMs = () => globalThis.IMPOSTOR_TAKEOVER ?? 25_000;

export const savedHostRoom = () => {
  const s = store.get('host', null);
  return s && Date.now() - s.at < ROOM_TTL ? s : null;
};
export const forgetHostRoom = () => store.del('host');

const blockedHere = () => store.get('blocked', []);

/** Dopisuje do listy na tym urządzeniu hasła, które ekipa odrzuciła od ostatniego razu. */
function mergeBlocked(now, before = []) {
  const old = new Set(before);
  const mine = blockedHere();
  const have = new Set(mine);
  const add = (now || []).filter((k) => typeof k === 'string' && !old.has(k) && !have.has(k));
  if (add.length) store.set('blocked', [...mine, ...add].slice(-500));
}

class Base {
  constructor(code) {
    this.code = code;
    this.view = null;
    this.status = 'connecting';
    this.subs = new Set();
    this.recvAt = 0;
  }

  on(fn) { this.subs.add(fn); return () => this.subs.delete(fn); }
  emit(ev) { this.subs.forEach((fn) => fn(ev)); }
  setView(v) { this.view = v; this.recvAt = Date.now(); this.emit({ t: 'view' }); }
  setStatus(s) { this.status = s; this.emit({ t: 'status' }); }
  /** Ile milisekund zostało. Liczone lokalnie, więc różnice zegarów nie mają znaczenia. */
  left() { return this.view?.left == null ? null : Math.max(0, this.view.left - (Date.now() - this.recvAt)); }
  /** Przekazuje ekran nowej sesji (przejęcie pokoju). */
  moveTo(session) { this.moved = session; this.emit({ t: 'moved', session }); }
}

export class HostSession extends Base {
  /**
   * @param profile  { nick, avatar }
   * @param saved    pokój zapisany na tym urządzeniu (powrót po przeładowaniu)
   * @param inherit  { heir, code, token, hash, note, from }: przejęcie cudzego pokoju
   * @param code     kod dla nowego pokoju; gospodarz otwiera od nowa pokój, którego już nie ma
   */
  constructor(profile, saved, inherit, code) {
    super(saved?.room.code || inherit?.code || code || makeCode());
    this.isHost = true;
    this.profile = profile;
    this.next = saved?.next || makeCode();
    this.heirV = 0;
    this.heirSent = !!saved?.heirSent; // gracze mają spadek, więc mogli już przejąć pokój
    this.room = new Room({ code: this.code, onChange: () => this.sync(), onEvent: (e) => this.broadcast(e) });
    if (saved) {
      this.token = saved.token;
      this.room.restore(saved.room);
    } else if (inherit) {
      this.token = inherit.token;
      this.room.inherit(inherit.heir, inherit.token, inherit.hash, inherit.note);
      if (!this.room.settings.cats.length) this.room.settings = { ...this.room.settings, cats: store.settings().cats };
      this.room.addBlocked(blockedHere());
    } else {
      this.token = randomId(16);
      this.room.settings = { ...this.room.settings, ...store.settings() };
      this.room.memory.used = store.get('used', []);
      this.room.memory.blocked = blockedHere();
    }
    this.net = new HostNet(this.code, {
      message: (link, m) => this.receive(link, m),
      gone: (link) => { if (link.data.id && !link.data.tv && this.linkOf(link.data.id) === undefined) this.room.setOffline(link.data.id); },
      status: (n) => {
        if (this.bye) return;
        if (!n) this.downAt ||= Date.now();
        else if (this.downAt) { if (Date.now() - this.downAt > takeoverMs()) this.checkMoved(); this.downAt = 0; }
        this.setStatus(n ? 'open' : this.status === 'connecting' ? 'connecting' : 'lost');
      },
    });
    // Ten sam pokój otwarty w drugiej karcie: nowa przejmuje grę, stara się wycofuje.
    if (globalThis.BroadcastChannel) {
      this.bc = new BroadcastChannel(`impostor-host-${this.code}`);
      this.bc.onmessage = () => this.retire();
      this.bc.postMessage('mine');
    }
    this.id = this.room.join(this.token, profile.nick, profile.avatar).id;
    hashToken(this.token).then((h) => { const p = this.room.get(this.id); if (p) { p.hash = h; this.sync(); } });
    this.tickAt = Date.now();
    this.timer = setInterval(() => {
      // Telefon spał dłużej, niż gracze czekają: może pokój już przejął ktoś inny.
      if (Date.now() - this.tickAt > takeoverMs()) this.checkMoved();
      this.tickAt = Date.now();
      this.room.tick();
    }, 250);
    // Gospodarz wraca do zapisanego pokoju po dłuższej przerwie: może gracze już przeszli dalej.
    if (saved && Date.now() - saved.at > takeoverMs()) setTimeout(() => this.checkMoved(), 0);
    // Po przejęciu stary kod dalej działa: kto otworzy stary link z zaproszeniem, trafi tutaj.
    if (inherit?.from) {
      this.redirect = new HostNet(inherit.from, {
        message: (link, m) => { if (m?.t === 'hello') this.redirect.send(link, { t: 'bye', why: 'moved', to: this.code }); },
        gone: () => {},
        status: () => {},
      });
    }
    this.onHide = () => this.flush();
    this.onUnblock = () => { this.room.memory.blocked = []; this.sync(); };
    globalThis.addEventListener?.('pagehide', this.onHide);
    globalThis.addEventListener?.('impostor-unblock', this.onUnblock);
    globalThis.document?.addEventListener('visibilitychange', this.onHide);
  }

  linkOf(id) { return [...this.net.links.values()].find((l) => l.data.id === id); }

  async receive(link, m) {
    if (this.bye) return;
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') { this.room.tick(); return; } // zegar gry chodzi też, gdy gospodarz ma kartę w tle
    if (m.t === 'hello' && m.tv === true) {
      Object.assign(link.data, { id: 'tv', tv: true });
      this.show(link);
      return;
    }
    if (m.t === 'hello') {
      const hash = typeof m.token === 'string' && m.token.length <= 64 ? await hashToken(m.token) : undefined;
      if (this.bye) return;
      const res = this.room.join(m.token, m.nick, m.avatar, hash);
      if (res.error) { this.net.send(link, { t: 'bye', why: res.error }); return; }
      if (res.id === this.id) return;
      for (const old of this.net.links.values()) {
        if (old !== link && old.data.id === res.id) { this.net.send(old, { t: 'bye', why: 'elsewhere' }); this.net.drop(old, true); }
      }
      link.data.id = res.id;
      if (Array.isArray(m.blocked)) { this.room.addBlocked(m.blocked); this.sync(); }
      this.show(link);
      return;
    }
    const { id } = link.data;
    if (!id) return;
    if (m.t === 'sync') { link.data.chatN = null; this.show(link); return; }
    if (m.t === 'leave') { this.net.drop(link, true); if (!link.data.tv) this.room.leave(id); return; }
    if (link.data.tv) return;
    const err = this.room.act(id, m);
    if (err) this.net.send(link, { t: 'note', text: err });
  }

  show(link) {
    link.data.rev = this.rev = (this.rev || 0) + 1;
    const { chat, ...v } = this.room.view(link.data.id);
    if (link.data.tv) v.tv = true;
    // Czat to większość paczki, więc leci tylko wtedy, gdy ktoś coś napisał.
    const chatN = chat.at(-1)?.n || 0;
    if (chatN !== link.data.chatN) v.chat = chat;
    link.data.chatN = v.chatN = chatN;
    // Spadek też tylko po zmianie. Telewizor nie przejmie pokoju, więc dostaje tylko nowy kod, żeby pójść za graczami.
    if (this.heirMsg && link.data.heirV !== this.heirV) { v.heir = link.data.tv ? { next: this.next } : this.heirMsg; link.data.heirV = this.heirV; }
    this.net.send(link, { t: 'view', r: link.data.rev, v });
  }

  broadcast(ev) {
    for (const l of this.net?.links.values() || []) if (l.data.id) this.net.send(l, ev);
    this.emit(ev);
  }

  /** Między rundami odświeża spadek dla następcy. W trakcie rundy zostaje ten sprzed niej. */
  updateHeir() {
    const h = this.room.heir();
    if (!h || h.players.length < 2) return;
    const json = JSON.stringify(h);
    if (json === this.heirJson) return;
    this.heirJson = json;
    this.heirV++;
    this.heirMsg = { next: this.next, h };
  }

  sync() {
    if (!this.id && this.room.players.length) this.id = this.room.hostId;
    this.updateHeir();
    for (const l of [...(this.net?.links.values() || [])]) {
      if (!l.data.id) continue;
      if (!l.data.tv && !this.room.get(l.data.id)) { this.net.drop(l, true); continue; }
      this.show(l);
    }
    if (this.id) this.setView(this.room.view(this.id));
    this.save();
  }

  /** Zapis całego pokoju przy każdej literze byłby kosztowny na słabszych telefonach. */
  save() {
    this.saving ||= setTimeout(() => this.flush(), 300);
  }

  flush() {
    clearTimeout(this.saving);
    this.saving = null;
    if (this.bye || this.gone) return;
    store.set('host', { at: Date.now(), token: this.token, next: this.next, heirSent: this.heirSent || this.heirV > 0, room: this.room.snapshot() });
    store.set('used', this.room.memory.used);
    store.set('blocked', this.room.memory.blocked);
  }

  act(m) {
    if (m.t === 'kick') {
      const l = this.linkOf(m.id);
      if (l) this.net.send(l, { t: 'bye', why: 'kicked' });
    }
    const err = this.room.act(this.id, m);
    if (m.t === 'settings') store.saveSettings(this.room.settings);
    if (err) this.emit({ t: 'note', text: err });
  }

  /**
   * Wracamy po długiej nieobecności. Jeśli gracze zdążyli przenieść się do nowego pokoju,
   * dołączamy tam jako zwykły gracz; jeśli nie, prowadzimy dalej ten.
   */
  checkMoved() {
    if (this.bye || this.gone || this.probe || !(this.heirV || this.heirSent)) return;
    const probe = new ClientSession(this.next, this.profile, { token: this.token, probe: true });
    this.probe = probe;
    const off = probe.on((ev) => {
      if (ev.t !== 'status') return;
      if (probe.status === 'open') {
        off();
        // Ktoś, kto jeszcze się do nas dobija, też powinien przejść.
        this.broadcast({ t: 'bye', why: 'moved', to: this.next });
        this.retire('moved');
        forgetHostRoom();
        probe.probe = false;
        store.set(`seat:${this.next}`, { token: this.token, at: Date.now() });
        this.moveTo(probe);
      } else if (['missing', 'offline'].includes(probe.status)) {
        off();
        probe.stop();
        this.probe = null;
      }
    });
  }

  unhook() {
    clearTimeout(this.saving);
    globalThis.removeEventListener?.('pagehide', this.onHide);
    globalThis.removeEventListener?.('impostor-unblock', this.onUnblock);
    globalThis.document?.removeEventListener('visibilitychange', this.onHide);
  }

  retire(why = 'elsewhere') {
    if (this.bye) return;
    this.unhook();
    this.bye = why;
    clearInterval(this.timer);
    this.net.stop();
    this.redirect?.stop();
    this.bc?.close();
    this.probe?.stop();
    if (why !== 'moved') this.setStatus('ended');
  }

  leave() {
    if (this.bye || this.gone) return;
    this.gone = true;
    this.unhook();
    this.bc?.close();
    this.probe?.stop();
    this.broadcast({ t: 'bye', why: 'closed' });
    clearInterval(this.timer);
    this.net.stop();
    this.redirect?.stop();
    forgetHostRoom();
  }
}

export class ClientSession extends Base {
  /**
   * @param opts { token, tv, probe, takeover }
   *   token     zamiast zapisanego (przejście do nowego pokoju z tym samym miejscem)
   *   tv        duży ekran: ogląda, nie gra
   *   probe     tylko sprawdzamy, czy pokój istnieje
   *   takeover  { cands, k, heir, note }: idziemy do nowego pokoju; jeśli go nie ma, prowadzi kolejny w kolejce
   */
  constructor(code, profile, opts = {}) {
    super(code);
    this.isHost = false;
    this.tv = !!opts.tv;
    this.probe = !!opts.probe;
    this.profile = profile;
    this.takeover = opts.takeover || null;
    // Token trzymamy na urządzeniu: po przeładowaniu strony wracasz na swoje miejsce.
    const key = `seat:${code}`;
    const seat = store.get(key, null);
    this.token = opts.token || (seat && Date.now() - seat.at < ROOM_TTL ? seat.token : randomId(16));
    this.seatKey = key;
    // Telewizor nie zajmuje miejsca: to samo urządzenie może potem dołączyć jako gracz.
    if (!this.probe && !this.tv) store.set(key, { token: this.token, at: Date.now() });
    const heir = store.get(`heir:${code}`, null);
    this.heir = heir && Date.now() - heir.at < ROOM_TTL ? heir : null;
    const hello = () => (this.tv
      ? { t: 'hello', tv: true, token: this.token }
      : { t: 'hello', token: this.token, ...profile, blocked: blockedHere().slice(-300) });
    this.net = new ClientNet(code, hello, {
      message: (m) => {
        if (m.t === 'view') {
          this.rev = m.r;
          m.v.chat ||= this.view?.chat || [];
          if ((m.v.chat.at(-1)?.n || 0) !== m.v.chatN) this.net.send({ t: 'sync' });
          if (m.v.heir) this.keepHeir(m.v.heir);
          delete m.v.heir;
          this.setView(m.v);
        }
        // Ping niesie numer ostatniego widoku: jeśli jakiś zgubiliśmy, prosimy o świeży.
        else if (m.t === 'ping' || m.t === 'pong') { if (m.r > (this.rev || 0)) this.net.send({ t: 'sync' }); }
        else if (m.t === 'bye' && m.why === 'moved' && typeof m.to === 'string' && /^[A-Z]{4}$/.test(m.to)) {
          this.net.stop();
          this.moveTo(new ClientSession(m.to, profile, { token: this.token, tv: this.tv }));
        } else if (m.t === 'bye') { this.net.stop(); if (m.why !== 'elsewhere') store.del(this.seatKey); this.bye = m.why; this.setStatus('ended'); }
        else this.emit(m);
      },
      status: (s) => {
        if (s === 'open') { this.rev = 0; this.lostAt = 0; this.takeover = null; }
        if (s === 'lost') this.lostAt ||= Date.now();
        if (s === 'missing' && this.takeover) { this.nextHeir(); return; }
        if (this.status !== 'ended') this.setStatus(s);
      },
    });
    // Odliczanie do przejęcia: ekran pokazuje, ile zostało i kto przejmie pokój.
    this.watch = setInterval(() => {
      if (!this.lostAt || this.status !== 'lost' || this.moved) return;
      // Telewizor idzie za graczami chwilę po nich, gdy nowy pokój już działa.
      if (this.tv && this.heir && Date.now() - this.lostAt >= takeoverMs() + 6000) {
        this.stop();
        this.moveTo(new ClientSession(this.heir.next, null, { tv: true }));
        return;
      }
      if (Date.now() - this.lostAt >= takeoverMs() && this.heirPlan()) this.startTakeover();
      else this.emit({ t: 'status' });
    }, 1000);
  }

  keepHeir(h) {
    if (!h || typeof h.next !== 'string' || !/^[A-Z]{4}$/.test(h.next)) return;
    if (h.h) mergeBlocked(h.h.memory?.blocked, this.heir?.h?.memory?.blocked);
    this.heir = { ...h, at: Date.now() };
    store.set(`heir:${this.code}`, this.heir);
  }

  /** Kolejka następców: kto był ostatnio połączony, w kolejności wejścia do pokoju. */
  heirPlan() {
    const v = this.view;
    if (this.tv || this.probe || !this.heir?.h || !v) return null;
    const known = new Set(this.heir.h.players.map((p) => p.id));
    const cands = v.players.filter((p) => p.online && p.id !== v.host && known.has(p.id)).map((p) => p.id);
    return cands.includes(v.me) ? cands : null;
  }

  /** Ile zostało do przejęcia i kto przejmie. Dla ekranu. */
  takeoverInfo() {
    const cands = this.heirPlan();
    if (!cands || !this.lostAt) return null;
    const who = this.view.players.find((p) => p.id === cands[0]);
    return { left: Math.max(0, takeoverMs() - (Date.now() - this.lostAt)), nick: who?.nick, me: cands[0] === this.view.me };
  }

  startTakeover() {
    const cands = this.heirPlan();
    const v = this.view;
    const host = v.players.find((p) => p.id === v.host)?.nick || 'Gospodarz';
    const playing = !['lobby', 'result', 'podium'].includes(v.phase);
    this.net.stop();
    clearInterval(this.watch);
    this.lostAt = 0;
    const plan = { cands, k: 0, heir: this.heir, me: v.me, host, playing, from: this.code };
    this.become(plan);
  }

  /** Albo sam prowadzę nowy pokój, albo idę do tego, kto prowadzi. */
  async become(plan) {
    const { heir, cands, k, me } = plan;
    if (cands[k] === me) {
      const nick = this.view?.players.find((p) => p.id === me)?.nick || this.profile.nick;
      const note = `${plan.host} zniknął. Pokój prowadzi teraz ${nick}.${plan.playing ? ' Runda przerwana, punkty zostają.' : ''}`;
      const hash = await hashToken(this.token);
      store.set(`seat:${heir.next}`, { token: this.token, at: Date.now() });
      this.moveTo(new HostSession(this.profile, null, { heir: heir.h, code: heir.next, token: this.token, hash, note, from: plan.from }));
    } else {
      this.moveTo(new ClientSession(heir.next, this.profile, { token: this.token, takeover: plan }));
    }
  }

  /** Nowego pokoju nie ma: jego gospodarz też zniknął. Następny w kolejce. */
  nextHeir() {
    const plan = { ...this.takeover, k: this.takeover.k + 1 };
    if (plan.k >= plan.cands.length) { this.takeover = null; this.setStatus('missing'); return; }
    if (plan.cands[plan.k] === plan.me) { this.stop(); this.become(plan); return; }
    this.takeover = plan;
    this.net.retryNow();
  }

  act(m) { this.net.send(m); }

  retry() { this.net.retryNow(); }

  stop() { clearInterval(this.watch); this.net.stop(); }

  leave() {
    this.net.send({ t: 'leave' });
    this.stop();
    store.del(this.seatKey);
    store.del(`heir:${this.code}`);
  }
}
