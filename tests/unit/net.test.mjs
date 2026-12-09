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
  // Szyfrogram w base64 potrafi przypadkiem zawierać „Ala”, więc patrzymy na wszystko oprócz niego.
  const bad = wire.map((m) => m.replace(/"(d|iv|pub)":"[^"]*"/g, '')).filter((m) => m.includes(word.w) || m.includes('Ala') || m.includes('"role"'));
  assert.ok(!bad.length, `na kablu widać treść: ${bad.join('\n').slice(0, 400)}`);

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

test('gospodarz znika: pokój przejmuje następca, a gospodarz wraca jako gracz', async () => {
  globalThis.IMPOSTOR_TAKEOVER = 3000;
  const host = new HostSession({ nick: 'Szef', avatar: 'kot' });
  await until(() => host.status === 'open');
  const c1 = join(host.code, 'Ala');
  const c2 = join(host.code, 'Ola');
  await until(() => c1.view?.players.length === 3 && c2.view?.players.length === 3);
  host.room.players[1].score = 4;
  host.room.changed();
  await until(() => c1.heir && c2.heir && c1.heir.h.players.length === 3 && c2.view.players[1].score === 4);
  host.act({ t: 'start' });
  await until(() => c2.view.phase === 'deal');

  // Gospodarz znika bez pożegnania (zablokowany telefon, padnięta bateria).
  host.unhook(); clearInterval(host.timer); host.net.stop();
  let s1; let s2;
  c1.on((e) => { if (e.t === 'moved') s1 = e.session; });
  c2.on((e) => { if (e.t === 'moved') s2 = e.session; });
  await until(() => c1.status === 'lost' && c1.takeoverInfo()?.nick === 'Ala', 30_000);
  await until(() => s1 && s2, 20_000);
  assert.ok(s1.isHost, 'Ala, pierwsza w kolejce, prowadzi nowy pokój');
  assert.equal(s1.code, c1.heir.next);
  assert.ok(!s2.isHost);
  await until(() => s2.view?.players.find((p) => p.nick === 'Ola')?.online && s1.view.players.length === 3, 20_000);
  assert.equal(s2.view.phase, 'lobby');
  assert.equal(s2.view.host, s2.view.players[0].id);
  assert.equal(s2.view.players.find((p) => p.nick === 'Ala').score, 4, 'punkty przepadły');
  assert.ok(s2.view.chat.some((m) => m.sys && m.text.includes('prowadzi teraz Ala')));

  // Stary gospodarz się budzi i dołącza do nowego pokoju na swoje miejsce.
  host.bye = null;
  let back;
  host.on((e) => { if (e.t === 'moved') back = e.session; });
  host.checkMoved();
  await until(() => back?.view, 20_000);
  assert.ok(!back.isHost);
  assert.equal(back.view.players.find((p) => p.id === back.view.me).nick, 'Szef');
  assert.equal(s1.room.players.length, 3);
  s1.leave();
  await until(() => s2.bye === 'closed' && back.bye === 'closed');
});

test('telewizor ogląda, ale nie jest graczem', async () => {
  const host = new HostSession({ nick: 'Szef', avatar: 'kot' });
  await until(() => host.status === 'open');
  const tv = new ClientSession(host.code, null, { tv: true });
  await until(() => tv.view?.tv);
  assert.equal(host.room.players.length, 1);
  tv.act({ t: 'chat', text: 'hej' });
  tv.act({ t: 'start' });
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(host.room.chat.length, 0);
  host.leave();
  await until(() => tv.bye === 'closed');
});
