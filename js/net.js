// Transport: kto z kim gada i jak to zaszyfrować. O zasadach gry nic nie wie.
//
// Każdy pokój to jeden temat "skrzynka gospodarza" i po jednym temacie na gracza.
// Gracz i gospodarz wymieniają klucze (ECDH P-256), a potem wszystko leci AES-GCM,
// więc nawet ktoś podsłuchujący brokera, w tym inny gracz, nie zobaczy cudzej roli.
import { BROKERS, PROTOCOL } from './config.js';
import { Mqtt } from './mqtt.js';

const PING = 4000;
const DEAD = 14_000;
const enc = new TextEncoder();
const dec = new TextDecoder();

const b64 = (buf) => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Skrót tokenu gracza. Po przejęciu pokoju nowy gospodarz rozpoznaje graczy po skrótach, a tokenów nie zna. */
export async function hashToken(token) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(`${PROTOCOL}:${token}`));
  return Array.from(new Uint8Array(d).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}
export const randomId = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');

// Bez samogłosek (nie ułożą się brzydkie słowa) i bez liter, które się mylą.
const LETTERS = 'BCDFGHJKLMNPRSTWXZ';
export const makeCode = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % LETTERS.length]).join('');
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

const newKeys = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
const exportPub = async (k) => b64(await crypto.subtle.exportKey('raw', k.publicKey));

async function sharedKey(mine, theirPub, code) {
  const pub = await crypto.subtle.importKey('raw', unb64(theirPub), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, mine.privateKey, 256);
  const raw = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode(PROTOCOL), info: enc.encode(code) }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/**
 * Szyfrowany kanał. Numer wiadomości jest uwierzytelniony razem z kierunkiem,
 * więc powtórzone, przestawione albo odbite paczki są odrzucane.
 */
class Channel {
  constructor(key, side) {
    Object.assign(this, { key, side, out: 0, in: 0, tx: Promise.resolve(), rx: Promise.resolve() });
  }

  aad(side, n) { return enc.encode(`${side}:${n}`); }

  // Szyfrowanie jest asynchroniczne; łańcuch obietnic pilnuje kolejności.
  seal(obj, send) {
    const n = ++this.out;
    const data = enc.encode(JSON.stringify(obj));
    this.tx = this.tx.then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: this.aad(this.side, n) }, this.key, data);
      send({ n, iv: b64(iv), d: b64(ct) });
    }).catch(() => {});
  }

  open(m, done) {
    this.rx = this.rx.then(async () => {
      if (!Number.isInteger(m.n) || m.n <= this.in) return;
      const other = this.side === 'h' ? 'c' : 'h';
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m.iv), additionalData: this.aad(other, m.n) }, this.key, unb64(m.d));
      this.in = m.n;
      done(JSON.parse(dec.decode(pt)));
    }).catch(() => {});
  }
}

const topics = (code) => ({ host: `${PROTOCOL}/${code}/h`, client: (cid) => `${PROTOCOL}/${code}/c/${cid}` });
const parse = (s) => { try { const m = JSON.parse(s); return m && typeof m === 'object' ? m : null; } catch { return null; } };

/** Woła fn, gdy użytkownik wraca do gry albo wraca internet. Telefony zgłaszają to kilkoma zdarzeniami naraz. */
function onWake(fn) {
  let last = 0;
  const go = () => {
    if (globalThis.document?.visibilityState === 'hidden' || Date.now() - last < 1000) return;
    last = Date.now();
    fn();
  };
  globalThis.document?.addEventListener('visibilitychange', go);
  globalThis.addEventListener?.('online', go);
  globalThis.addEventListener?.('pageshow', go);
  return () => {
    globalThis.document?.removeEventListener('visibilitychange', go);
    globalThis.removeEventListener?.('online', go);
    globalThis.removeEventListener?.('pageshow', go);
  };
}

// ---------------------------------------------------------------- gospodarz

export class HostNet {
  /** @param on { message(link, msg), gone(link), status(n) }, gdzie n = liczba działających brokerów */
  constructor(code, on) {
    Object.assign(this, { code, on, t: topics(code), links: new Map(), conns: [], redial: [], stopped: false });
    this.keys = newKeys();
    BROKERS.forEach((b, i) => this.dial(b, i, 1000));
    this.lastBeat = Date.now();
    this.beat = setInterval(() => this.heartbeat(), PING);
    this.unwake = onWake(() => this.conns.forEach((c, i) => (c?.closed ? this.dial(BROKERS[i], i, 1000) : c?.probe())));
  }

  dial(broker, i, wait) {
    clearTimeout(this.redial[i]);
    if (this.stopped || (this.conns[i] && !this.conns[i].closed)) return;
    let ok = false;
    const c = new Mqtt(broker, [this.t.host], {
      open: () => { ok = true; this.status(); },
      message: (_, text) => this.receive(c, parse(text)),
      close: () => {
        this.status();
        if (!this.stopped) this.redial[i] = setTimeout(() => this.dial(broker, i, ok ? 1000 : Math.min(wait * 2, 30_000)), ok ? 500 : wait);
      },
    });
    this.conns[i] = c;
  }

  status() { this.on.status?.(this.conns.filter((c) => c?.open).length); }

  async receive(conn, m) {
    if (!m || typeof m.c !== 'string' || !/^[0-9a-f]{24}$/.test(m.c)) return;
    if (m.k === 'hi' && typeof m.pub === 'string' && m.pub.length < 200) {
      // Ten sam gracz puka przez kilka brokerów naraz: każda droga dostaje osobny kanał.
      const at = this.conns.indexOf(conn);
      const id = `${at}/${m.c}`;
      if (this.links.has(id) || this.links.size > 80) return;
      const link = { id, cid: m.c, at, seen: Date.now(), ch: null, data: {} };
      this.links.set(id, link);
      try {
        const keys = await this.keys;
        link.ch = new Channel(await sharedKey(keys, m.pub, this.code), 'h');
        conn.publish(this.t.client(m.c), JSON.stringify({ k: 'hi', pub: await exportPub(keys) }));
      } catch { this.links.delete(id); }
      return;
    }
    const link = this.links.get(`${this.conns.indexOf(conn)}/${m.c}`);
    if (!link && m.d) {
      // Gracz gada kluczem, którego nie znamy (np. gospodarz przeładował stronę): niech przywita się od nowa.
      conn.publish(this.t.client(m.c), JSON.stringify({ k: 'who' }));
      return;
    }
    if (!link?.ch || typeof m.d !== 'string') return;
    link.ch.open(m, (msg) => {
      link.seen = Date.now();
      // Odpowiadamy od razu, bo karta w tle ma spowolnione zegary, ale wiadomości dochodzą normalnie.
      if (msg?.t === 'ping') this.send(link, { t: 'pong', r: link.data.rev });
      if (msg?.t !== 'pong') this.on.message(link, msg);
    });
  }

  // Po indeksie brokera, nie po gnieździe: gdy gospodarzowi na chwilę padnie połączenie, kanał przeżyje.
  send(link, msg) { link.ch?.seal(msg, (m) => this.conns[link.at].publish(this.t.client(link.cid), JSON.stringify(m))); }

  drop(link, silent) {
    if (!this.links.delete(link.id)) return;
    if (!silent) this.on.gone(link);
  }

  heartbeat() {
    const now = Date.now();
    // Telefon gospodarza spał: to nie gracze zniknęli, tylko my.
    const slept = now - this.lastBeat > PING * 2;
    this.lastBeat = now;
    for (const link of [...this.links.values()]) {
      if (slept) link.seen = now;
      else if (now - link.seen > DEAD) { this.drop(link); continue; }
      this.send(link, { t: 'ping', r: link.data.rev });
    }
  }

  stop() {
    this.stopped = true;
    clearInterval(this.beat);
    this.redial.forEach(clearTimeout);
    this.unwake();
    setTimeout(() => this.conns.forEach((c) => c?.end()), 400); // niech pożegnanie zdąży wyjść
  }
}

// ---------------------------------------------------------------- gracz

export class ClientNet {
  /**
   * @param hello co wysłać po połączeniu (dostaje to gospodarz jako pierwszą wiadomość)
   * @param on    { message(msg), status('connecting'|'open'|'lost'|'missing') }
   */
  constructor(code, hello, on) {
    Object.assign(this, { code, hello, on, t: topics(code), live: null, ever: false, stopped: false, tries: 0 });
    this.connect();
    this.beat = setInterval(() => {
      if (!this.live) return;
      const now = Date.now();
      // Po wybudzeniu telefonu dajemy jedną szansę, zamiast od razu uznać połączenie za martwe.
      if (now - (this.lastBeat || now) > PING * 2) this.seen = Math.max(this.seen, now - DEAD + PING + 1000);
      this.lastBeat = now;
      if (now - this.seen > DEAD) this.lost();
      else this.send({ t: 'ping' });
    }, PING);
    this.unwake = onWake(() => { if (this.live) this.liveConn.probe(); else this.retryNow(); });
  }

  async connect() {
    if (this.stopped) return;
    clearTimeout(this.timer);
    this.closeAll();
    this.on.status(this.ever ? 'lost' : 'connecting');
    const attempt = (this.attempt = {});
    const keys = await newKeys();
    const pub = await exportPub(keys);
    if (this.attempt !== attempt || this.stopped) return;
    this.conns = BROKERS.map((b) => {
      const cid = randomId();
      let ch = null;
      let conn;
      const post = (m) => conn.publish(this.t.host, JSON.stringify({ ...m, c: cid }));
      const link = { send: (msg) => ch?.seal(msg, post) };
      conn = new Mqtt(b, [this.t.client(cid)], {
        open: () => post({ k: 'hi', pub }),
        message: async (_, text) => {
          const m = parse(text);
          if (!m || this.attempt !== attempt) return;
          if (m.k === 'hi') {
            if (this.live || ch) return; // ktoś był szybszy
            this.live = link;
            this.liveConn = conn;
            try { ch = new Channel(await sharedKey(keys, m.pub, this.code), 'c'); } catch { this.lost(); return; }
            this.seen = Date.now();
            this.ever = true;
            this.tries = 0;
            clearTimeout(this.timer);
            this.conns.forEach((c) => { if (c !== conn) c.end(); });
            link.send(this.hello());
            this.on.status('open');
          } else if (m.k === 'who') {
            if (this.live === link) this.lost();
          } else ch?.open(m, (msg) => { this.seen = Date.now(); if (msg.t === 'ping') link.send({ t: 'pong' }); this.on.message(msg); });
        },
        close: () => { if (this.live === link && this.attempt === attempt) this.lost(); },
      });
      return conn;
    });
    this.timer = setTimeout(() => {
      if (this.live) return;
      this.tries++;
      if (!this.ever && this.tries >= 2) {
        const anyBroker = this.conns.some((c) => c.open);
        this.closeAll();
        this.on.status(anyBroker ? 'missing' : 'offline');
      } else this.connect();
    }, this.ever ? 6000 : 7000);
  }

  retryNow() { this.tries = 0; this.connect(); }

  lost() {
    if (!this.live || this.stopped) return;
    this.live = null;
    this.connect();
  }

  send(msg) { this.live?.send(msg); }

  closeAll() {
    this.live = null;
    this.attempt = null;
    this.conns?.forEach((c) => c.end());
    this.conns = [];
  }

  stop() {
    this.stopped = true;
    clearInterval(this.beat);
    clearTimeout(this.timer);
    this.unwake();
    const conns = this.conns;
    setTimeout(() => conns?.forEach((c) => c.end()), 400);
  }
}
