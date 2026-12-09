// Transport na prawdziwym brokerze: szyfrowanie, zerwane połączenia, brak pokoju.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { startBroker } from '../broker.mjs';

const a = await startBroker(0);
const b = await startBroker(0);
globalThis.IMPOSTOR_BROKERS = [{ url: 'ws://127.0.0.1:1' }, { url: a.url }, { url: b.url }];
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
const { HostSession, ClientSession, savedHostRoom } = await import('../../js/session.js');

const wire = [];
for (const x of [a, b]) x.aedes.on('publish', (p) => { if (p.topic.startsWith('impostor')) wire.push(p.payload.toString()); });
const until = async (fn, ms = 9000) => { const t = Date.now(); while (!fn()) { if (Date.now() - t > ms) throw new Error(`timeout: ${fn}`); await new Promise((r) => setTimeout(r, 20)); } };
after(() => { a.stop(); b.stop(); setTimeout(() => process.exit(), 800).unref(); });

const join = (code, nick) => { const c = new ClientSession(code, { nick, avatar: 'lis' }); mem.delete(`impostor2:seat:${code}`); return c; };

test('lobby, runda, zerwanie brokera, powrót gospodarza', async () => {
  let host = new HostSession({ nick: 'Szef', avatar: 'kot' });
  await until(() => host.status === 'open');
  const c1 = join(host.code, 'Ala');
  const c2 = join(host.code, 'Ola');
  await until(() => c1.view?.players.length === 3 && c2.view?.players.length === 3 && host.view.players.length === 3);

  host.act({ t: 'start' });
  await until(() => c1.view.phase === 'deal' && c2.view.phase === 'deal');
  const { word } = host.room.round;
  assert.ok(wire.length > 5);
  assert.ok(!wire.some((m) => m.includes(word.w) || m.includes('Ala') || m.includes('"role"')), 'na kablu widać treść');

  c1.act({ t: 'ready' }); c2.act({ t: 'ready' }); host.act({ t: 'ready' });
  await until(() => c1.view.phase === 'talk');
  assert.ok(c1.left() > 170_000 && c1.left() <= 180_000);

  // Wszystkim zrywa gniazda w tej samej chwili.
  a.dropAll(); b.dropAll();
  await until(() => c1.status === 'lost' || c1.status === 'open');
  c1.act({ t: 'chat', text: 'x' });
  await until(() => c1.status === 'open' && c2.status === 'open' && host.status === 'open');
  await until(() => { c1.act({ t: 'chat', text: 'żyję' }); return c2.view.chat.some((m) => m.text === 'żyję'); });
  assert.equal(host.room.players.length, 3);

  // Gospodarz otwiera swój pokój w nowej karcie.
  const saved = JSON.parse(JSON.stringify(savedHostRoom()));
  const old = host;
  host = new HostSession({ nick: 'Szef', avatar: 'kot' }, saved);
  await until(() => old.status === 'ended');
  old.leave(); // wyjście ze starej karty nie może zamknąć pokoju
  assert.ok(savedHostRoom());
  await until(() => host.view.players.every((p) => p.online), 30_000);
  assert.equal(host.view.phase, 'talk');
  assert.equal(host.room.round.word.w, word.w);

  let bye;
  c1.on(() => { bye = c1.bye; });
  host.act({ t: 'kick', id: c1.view.me });
  await until(() => bye === 'kicked');
  host.leave();
  await until(() => c2.bye === 'closed');
  assert.equal(savedHostRoom(), null);
});

test('zły kod kończy się jasnym komunikatem', async () => {
  const c = join('ZZZZ', 'Nikt');
  await until(() => c.status === 'missing', 20_000);
  c.leave();
});
