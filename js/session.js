// Spina pokój z siecią. Ekran dostaje jeden interfejs: { view, status, act(), leave() },
// niezależnie od tego, czy patrzy gospodarz, czy zwykły gracz.
import { Room } from './room.js';
import { HostNet, ClientNet, makeCode, randomId } from './net.js';
import { store } from './store.js';

const ROOM_TTL = 3 * 60 * 60 * 1000;

export const savedHostRoom = () => {
  const s = store.get('host', null);
  return s && Date.now() - s.at < ROOM_TTL ? s : null;
};
export const forgetHostRoom = () => store.del('host');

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
}

export class HostSession extends Base {
  constructor(profile, saved) {
    super(saved?.room.code || makeCode());
    this.isHost = true;
    this.room = new Room({ code: this.code, onChange: () => this.sync(), onEvent: (e) => this.broadcast(e) });
    if (saved) {
      this.token = saved.token;
      this.room.restore(saved.room);
    } else {
      this.token = randomId(16);
      this.room.settings = { ...this.room.settings, ...store.settings() };
      this.room.memory.used = store.get('used', []);
      this.room.memory.blocked = store.get('blocked', []);
    }
    this.net = new HostNet(this.code, {
      message: (link, m) => this.receive(link, m),
      gone: (link) => { if (link.data.id && this.linkOf(link.data.id) === undefined) this.room.setOffline(link.data.id); },
      status: (n) => !this.bye && this.setStatus(n ? 'open' : this.status === 'connecting' ? 'connecting' : 'lost'),
    });
    // Ten sam pokój otwarty w drugiej karcie: nowa przejmuje grę, stara się wycofuje.
    if (globalThis.BroadcastChannel) {
      this.bc = new BroadcastChannel(`impostor-host-${this.code}`);
      this.bc.onmessage = () => this.retire();
      this.bc.postMessage('mine');
    }
    this.id = this.room.join(this.token, profile.nick, profile.avatar).id;
    this.timer = setInterval(() => this.room.tick(), 250);
    this.onHide = () => this.flush();
    globalThis.addEventListener?.('pagehide', this.onHide);
    globalThis.document?.addEventListener('visibilitychange', this.onHide);
  }

  linkOf(id) { return [...this.net.links.values()].find((l) => l.data.id === id); }

  receive(link, m) {
    if (this.bye) return;
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') { this.room.tick(); return; } // zegar gry chodzi też, gdy gospodarz ma kartę w tle
    if (m.t === 'hello') {
      const res = this.room.join(m.token, m.nick, m.avatar);
      if (res.error) { this.net.send(link, { t: 'bye', why: res.error }); return; }
      if (res.id === this.id) return;
      for (const old of this.net.links.values()) {
        if (old !== link && old.data.id === res.id) { this.net.send(old, { t: 'bye', why: 'elsewhere' }); this.net.drop(old, true); }
      }
      link.data.id = res.id;
      this.show(link);
      return;
    }
    const { id } = link.data;
    if (!id) return;
    if (m.t === 'sync') { link.data.chatN = null; this.show(link); return; }
    if (m.t === 'leave') { this.net.drop(link, true); this.room.leave(id); return; }
    const err = this.room.act(id, m);
    if (err) this.net.send(link, { t: 'note', text: err });
  }

  show(link) {
    link.data.rev = this.rev = (this.rev || 0) + 1;
    const { chat, ...v } = this.room.view(link.data.id);
    // Czat to większość paczki, więc leci tylko wtedy, gdy ktoś coś napisał.
    const chatN = chat.at(-1)?.n || 0;
    if (chatN !== link.data.chatN) v.chat = chat;
    link.data.chatN = v.chatN = chatN;
    this.net.send(link, { t: 'view', r: link.data.rev, v });
  }

  broadcast(ev) {
    for (const l of this.net?.links.values() || []) if (l.data.id) this.net.send(l, ev);
    this.emit(ev);
  }

  sync() {
    if (!this.id && this.room.players.length) this.id = this.room.hostId;
    for (const l of [...(this.net?.links.values() || [])]) {
      if (!l.data.id) continue;
      if (!this.room.get(l.data.id)) { this.net.drop(l, true); continue; }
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
    store.set('host', { at: Date.now(), token: this.token, room: this.room.snapshot() });
    store.set('used', this.room.memory.used);
  }

  act(m) {
    if (m.t === 'kick') {
      const l = this.linkOf(m.id);
      if (l) this.net.send(l, { t: 'bye', why: 'kicked' });
    }
    // Lista odrzuconych haseł mogła się zmienić w opcjach.
    this.room.memory.blocked = store.get('blocked', []);
    const err = this.room.act(this.id, m);
    if (m.t === 'settings') store.saveSettings(this.room.settings);
    store.set('blocked', this.room.memory.blocked);
    if (err) this.emit({ t: 'note', text: err });
  }

  unhook() {
    clearTimeout(this.saving);
    globalThis.removeEventListener?.('pagehide', this.onHide);
    globalThis.document?.removeEventListener('visibilitychange', this.onHide);
  }

  retire() {
    if (this.bye) return;
    this.unhook();
    this.bye = 'elsewhere';
    clearInterval(this.timer);
    this.net.stop();
    this.bc.close();
    this.setStatus('ended');
  }

  leave() {
    if (this.bye || this.gone) return;
    this.gone = true;
    this.unhook();
    this.bc?.close();
    this.broadcast({ t: 'bye', why: 'closed' });
    clearInterval(this.timer);
    this.net.stop();
    forgetHostRoom();
  }
}

export class ClientSession extends Base {
  constructor(code, profile) {
    super(code);
    this.isHost = false;
    // Token trzymamy na urządzeniu: po przeładowaniu strony wracasz na swoje miejsce.
    const key = `seat:${code}`;
    const seat = store.get(key, null);
    this.token = seat && Date.now() - seat.at < ROOM_TTL ? seat.token : randomId(16);
    store.set(key, { token: this.token, at: Date.now() });
    this.seatKey = key;
    this.net = new ClientNet(code, () => ({ t: 'hello', token: this.token, ...profile }), {
      message: (m) => {
        if (m.t === 'view') {
          this.rev = m.r;
          m.v.chat ||= this.view?.chat || [];
          if ((m.v.chat.at(-1)?.n || 0) !== m.v.chatN) this.net.send({ t: 'sync' });
          this.setView(m.v);
        }
        // Ping niesie numer ostatniego widoku: jeśli jakiś zgubiliśmy, prosimy o świeży.
        else if (m.t === 'ping' || m.t === 'pong') { if (m.r > (this.rev || 0)) this.net.send({ t: 'sync' }); }
        else if (m.t === 'bye') { this.net.stop(); if (m.why !== 'elsewhere') store.del(this.seatKey); this.bye = m.why; this.setStatus('ended'); }
        else this.emit(m);
      },
      status: (s) => { if (s === 'open') this.rev = 0; if (this.status !== 'ended') this.setStatus(s); },
    });
  }

  act(m) { this.net.send(m); }

  retry() { this.net.retryNow(); }

  leave() {
    this.net.send({ t: 'leave' });
    this.net.stop();
    store.del(this.seatKey);
  }
}
