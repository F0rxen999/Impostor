// Minimalny klient MQTT 3.1.1 (QoS 0) na WebSockecie. Tyle, ile potrzebuje gra, zamiast 300 kB biblioteki.

const enc = new TextEncoder();
const dec = new TextDecoder();

const str = (s) => {
  const b = enc.encode(s);
  return [b.length >> 8, b.length & 255, ...b];
};

function packet(type, body) {
  const len = [];
  let n = body.length;
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; len.push(b); } while (n);
  const out = new Uint8Array(1 + len.length + body.length);
  out[0] = type;
  out.set(len, 1);
  out.set(body, 1 + len.length);
  return out;
}

export class Mqtt {
  /**
   * @param broker { url, username?, password? }
   * @param topics tematy do zasubskrybowania
   * @param on     { open(), message(topic, text), close() }
   */
  constructor(broker, topics, on) {
    this.on = on;
    this.topics = topics;
    this.open = false;
    this.closed = false;
    this.buf = new Uint8Array(0);
    let ws;
    try { ws = new WebSocket(broker.url, 'mqtt'); } catch { queueMicrotask(() => this.end()); return; }
    this.ws = ws;
    ws.binaryType = 'arraybuffer';
    this.guard = setTimeout(() => { if (!this.open) this.end(); }, 10_000);
    ws.onopen = () => {
      const id = `imp${Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(16).padStart(2, '0')).join('')}`;
      const user = broker.username !== undefined;
      const flags = 0x02 | (user ? 0xc0 : 0);
      ws.send(packet(0x10, [...str('MQTT'), 4, flags, 0, 40, ...str(id), ...(user ? [...str(broker.username), ...str(broker.password || '')] : [])]));
    };
    ws.onmessage = (e) => this.feed(new Uint8Array(e.data));
    ws.onclose = () => this.end();
    ws.onerror = () => this.end();
  }

  feed(chunk) {
    this.heard = true;
    const joined = new Uint8Array(this.buf.length + chunk.length);
    joined.set(this.buf);
    joined.set(chunk, this.buf.length);
    this.buf = joined;
    for (;;) {
      const b = this.buf;
      let len = 0;
      let mul = 1;
      let i = 1;
      for (;; i++) {
        if (i >= b.length) return;
        len += (b[i] & 127) * mul;
        mul *= 128;
        if (!(b[i] & 128)) break;
        if (i > 4) { this.end(); return; }
      }
      const start = i + 1;
      if (b.length < start + len) return;
      this.buf = b.slice(start + len);
      this.handle(b[0], b.subarray(start, start + len));
    }
  }

  handle(head, body) {
    const type = head >> 4;
    if (type === 2) {
      if (body[1] !== 0) { this.end(); return; }
      this.ws.send(packet(0x82, [0, 1, ...this.topics.flatMap((t) => [...str(t), 0])]));
      this.ping = setInterval(() => this.raw(new Uint8Array([0xc0, 0])), 20_000);
    } else if (type === 9) {
      // Broker może odmówić subskrypcji; wtedy jest dla nas bezużyteczny.
      if (body.subarray(2).includes(0x80)) { this.end(); return; }
      this.open = true;
      clearTimeout(this.guard);
      this.on.open?.();
    } else if (type === 3) {
      const n = (body[0] << 8) | body[1];
      const skip = 2 + n + ((head >> 1) & 3 ? 2 : 0);
      this.on.message?.(dec.decode(body.subarray(2, 2 + n)), dec.decode(body.subarray(skip)));
    }
  }

  /** Po wybudzeniu telefonu gniazdo bywa martwe, choć przeglądarka jeszcze o tym nie wie. Pytamy i nie czekamy długo. */
  probe(ms = 2500) {
    if (!this.open) return;
    this.heard = false;
    this.raw(new Uint8Array([0xc0, 0]));
    setTimeout(() => { if (!this.heard) this.end(); }, ms);
  }

  raw(bytes) { if (this.ws?.readyState === 1) this.ws.send(bytes); }

  publish(topic, text) {
    if (!this.open) return;
    const t = str(topic);
    const p = enc.encode(text);
    const body = new Uint8Array(t.length + p.length);
    body.set(t);
    body.set(p, t.length);
    this.raw(packet(0x30, body));
  }

  end() {
    if (this.closed) return;
    this.closed = true;
    this.open = false;
    clearTimeout(this.guard);
    clearInterval(this.ping);
    try { this.ws?.close(); } catch { /* już zamknięty */ }
    this.on.close?.();
  }
}
