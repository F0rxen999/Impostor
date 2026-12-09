import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../../js/room.js';
import { roleFor } from '../../js/engine.js';

function make(n = 4, settings = {}) {
  const clock = { t: 1_000_000 };
  const room = new Room({ code: 'TEST', now: () => clock.t });
  const p = [];
  for (let i = 0; i < n; i++) p.push(room.join(`token-000${i}`, `Gracz${i + 1}`, 'lis').id);
  room.act(p[0], { t: 'settings', settings });
  const go = (ms) => { clock.t += ms; room.tick(); };
  return { room, p, clock, go };
}
const ready = (room, p) => p.forEach((id) => room.act(id, { t: 'ready' }));

test('pełna runda: od lobby do wyniku', () => {
  const { room, p } = make();
  assert.equal(room.act(p[1], { t: 'start' }), undefined);
  assert.equal(room.phase, 'lobby', 'tylko gospodarz startuje');
  room.act(p[0], { t: 'start' });
  assert.equal(room.phase, 'deal');
  ready(room, p);
  assert.equal(room.phase, 'talk');
  p.slice(0, 3).forEach((id) => room.act(id, { t: 'want' }));
  assert.equal(room.phase, 'vote');
  const imp = room.round.impostors[0];
  p.forEach((id) => room.act(id, { t: 'vote', ids: [id === imp ? p.find((x) => x !== imp) : imp] }));
  assert.equal(room.phase, 'guess');
  room.act(imp, { t: 'guess', text: 'na pewno nie to' });
  assert.equal(room.phase, 'result');
  assert.equal(room.view(p[0]).result.winner, 'crew');
  room.act(p[0], { t: 'start' });
  assert.equal(room.phase, 'deal');
  assert.equal(room.roundNo, 2);
});

test('widok gracza nie zawiera cudzych ról ani tokenów', () => {
  for (let i = 0; i < 60; i++) {
    const { room, p } = make(5, { wild: true });
    room.act(p[0], { t: 'start' });
    const imp = room.round.impostors[0];
    const v = JSON.stringify(room.view(imp));
    assert.ok(!v.includes(`"${room.round.word.w}"`));
    assert.ok(!v.includes('token-'));
    for (const id of p) {
      const view = room.view(id);
      assert.deepEqual(view.role, roleFor(room.round, id));
      assert.equal(view.result, undefined);
      assert.equal(view.impostors, undefined);
    }
    assert.equal(room.view(p[1]).settings.custom, undefined);
  }
});

test('skojarzenia pisane: kolejka, limit czasu, zakaz podawania hasła', () => {
  const { room, p, go } = make(3, { talk: 'text', clueRounds: 2 });
  room.act(p[0], { t: 'start' });
  ready(room, p);
  assert.equal(room.phase, 'clues');
  const crew = room.round.ids.find((id) => !room.round.impostors.includes(id));
  while (room.turnId !== crew) go(45_000);
  assert.match(room.act(crew, { t: 'clue', text: `to ${room.round.word.w}` }), /zdradza/);
  const before = room.g.turn;
  room.act(room.round.order.find((x) => x !== crew), { t: 'clue', text: 'wtrącam się' });
  assert.equal(room.g.turn, before);
  room.act(crew, { t: 'clue', text: 'zzz' });
  assert.equal(room.g.clues.length, 1);
  for (let i = 0; i < 8; i++) go(45_000);
  assert.notEqual(room.phase, 'clues');
});

test('rozłączony gracz dostaje chwilę, potem gra idzie dalej; może wrócić', () => {
  const { room, p, go } = make(4);
  room.act(p[0], { t: 'start' });
  room.setOffline(p[3]);
  p.slice(0, 3).forEach((id) => room.act(id, { t: 'ready' }));
  assert.equal(room.phase, 'deal');
  go(16_000);
  assert.equal(room.phase, 'talk');
  assert.equal(room.join('token-0003', 'Cokolwiek').id, p[3]);
  assert.ok(room.view(p[3]).role);
});

test('ucieczka impostora albo zbyt wielu graczy anuluje rundę', () => {
  const a = make(5);
  a.room.act(a.p[0], { t: 'start' });
  a.room.round.impostors = [a.p[2]];
  a.room.leave(a.p[2]);
  assert.equal(a.room.phase, 'lobby');
  assert.equal(a.room.players.length, 4);
  const b = make(3);
  b.room.act(b.p[0], { t: 'start' });
  b.room.round.impostors = [b.p[0]];
  b.room.leave(b.p[2]);
  assert.equal(b.room.phase, 'lobby');
});

test('spóźnialski ogląda, a w następnej rundzie gra', () => {
  const { room, p } = make(3);
  room.act(p[0], { t: 'start' });
  const late = room.join('token-late', 'Spóźnialski').id;
  assert.equal(room.view(late).role, null);
  room.act(late, { t: 'ready' });
  room.act(late, { t: 'vote', ids: [p[0]] });
  assert.equal(room.g.ready.length, 0);
  room.phase = 'result';
  room.act(p[0], { t: 'start' });
  assert.ok(room.round.ids.includes(late));
});

test('snajper kończy rundę, inni nie mogą strzelać', () => {
  const { room, p } = make(4);
  room.act(p[0], { t: 'start' });
  ready(room, p);
  const imp = room.round.impostors[0];
  const [a, b] = p.filter((x) => x !== imp);
  room.round.wild = { kind: 'sniper', owner: a };
  room.act(b, { t: 'shoot', id: imp });
  assert.equal(room.phase, 'talk');
  room.act(a, { t: 'shoot', id: imp });
  assert.equal(room.phase, 'result');
  assert.equal(room.g.result.reason, 'shot-hit');
});

test('niemowa pisze tylko emoji, i tylko do połowy czasu', () => {
  const { room, p, go } = make(4, { time: 60 });
  room.act(p[0], { t: 'start' });
  ready(room, p);
  const mute = p.find((x) => !room.round.impostors.includes(x));
  room.round.wild = { kind: 'mute', owner: mute };
  assert.match(room.act(mute, { t: 'chat', text: 'hej' }), /emoji/);
  assert.equal(room.act(mute, { t: 'chat', text: '🐑' }), undefined);
  go(31_000);
  assert.equal(room.act(mute, { t: 'chat', text: 'hej' }), undefined);
});

test('nicki są unikalne i czyste, wyrzucony nie wraca, pokój ma limit', () => {
  const { room, p } = make(2);
  const x = room.join('token-dup1', '  gracz1\n ', 'lis');
  assert.equal(room.get(x.id).nick, 'gracz1 2');
  assert.equal(new Set(room.players.map((q) => q.avatar)).size, 3);
  room.act(p[0], { t: 'kick', id: x.id });
  assert.equal(room.join('token-dup1', 'A').error, 'kicked');
  for (let i = 0; i < 10; i++) room.join(`token-full${i}`, 'X');
  assert.equal(room.join('token-over', 'X').error, 'full');
});

test('zapis i odtworzenie pokoju w środku rundy', () => {
  const { room, p, clock } = make(4);
  room.act(p[0], { t: 'start' });
  ready(room, p);
  const copy = new Room({ code: 'TEST', now: () => clock.t }).restore(JSON.parse(JSON.stringify(room.snapshot())));
  assert.equal(copy.phase, 'talk');
  assert.deepEqual(copy.view(p[0]).role, room.view(p[0]).role);
  copy.tick();
  assert.equal(copy.phase, 'talk', 'czeka na powrót graczy');
  assert.equal(copy.join('token-0002', '').id, p[2]);
});

test('śmieciowe wiadomości niczego nie psują', () => {
  const { room, p } = make(3);
  room.act(p[0], { t: 'start' });
  for (const m of [null, 1, {}, { t: 'vote' }, { t: 'vote', ids: 'x' }, { t: 'chat', text: {} }, { t: 'kick', id: p[0] }, { t: '__proto__' }, { t: 'settings' }]) {
    p.forEach((id) => room.act(id, m));
    room.act('nikt', m);
  }
  assert.equal(room.phase, 'deal');
});

/** Rozgrywa jedną rundę na głos; wszyscy głosują na `target(imp)`. */
function play({ room, p }, target) {
  room.act(p[0], { t: 'start' });
  assert.equal(room.phase, 'deal');
  ready(room, p);
  room.act(p[0], { t: 'skip' });
  const imp = room.round.impostors[0];
  const t = target(imp);
  p.forEach((id) => room.act(id, { t: 'vote', ids: id === t ? [] : [t] }));
  if (room.phase === 'guess') room.act(imp, { t: 'guess', text: 'qqq' });
  assert.equal(room.phase, 'result');
  return imp;
}

test('mecz na rundy kończy się podium, a nowy zaczyna od zera', () => {
  const x = make(4, { match: 'rounds', goalRounds: 2, lastChance: false });
  const { room, p } = x;
  play(x, (imp) => imp);
  room.act(p[0], { t: 'podium' });
  assert.equal(room.phase, 'result', 'podium dopiero po ostatniej rundzie');
  play(x, (imp) => imp);
  assert.ok(room.view(p[1]).match.over);
  room.act(p[1], { t: 'podium' });
  assert.equal(room.phase, 'result', 'podium odsłania gospodarz');
  room.act(p[0], { t: 'podium' });
  const v = room.view(p[1]);
  assert.equal(v.phase, 'podium');
  assert.equal(v.role, null);
  assert.equal(v.podium.places.length, 4);
  room.tick();
  room.setOffline(p[3]);
  assert.equal(room.phase, 'podium');
  room.join('token-0003', '');
  room.act(p[0], { t: 'start' });
  assert.equal(room.phase, 'deal');
  assert.ok(room.players.every((q) => q.score === 0));
  assert.equal(room.match.rounds, 0);
});

test('kciuki w dół usuwają hasło, remis je zostawia', () => {
  const x = make(4, { match: 'free' });
  const { room, p } = x;
  play(x, (imp) => imp);
  const key = room.round.word.key;
  room.act(p[1], { t: 'rate', v: -1 });
  room.act(p[2], { t: 'rate', v: 1 });
  room.act(p[2], { t: 'rate', v: 5 });
  assert.deepEqual(room.view(p[1]).rates, { up: 1, down: 1, mine: -1 });
  room.act(p[0], { t: 'lobby' });
  assert.deepEqual(room.memory.blocked, []);
  play(x, (imp) => imp);
  const bad = room.round.word.key;
  room.act(p[1], { t: 'rate', v: -1 });
  room.act(p[0], { t: 'start' });
  assert.deepEqual(room.memory.blocked, [bad]);
  assert.notEqual(key, undefined);
});

test('reakcje trafiają na czat w jednym dymku, a w głosowaniu tylko przelatują', () => {
  const { room, p, clock } = make(3);
  const fx = [];
  room.onEvent = (e) => fx.push(e);
  for (let i = 0; i < 3; i++) { room.act(p[1], { t: 'react', e: '😂' }); clock.t += 300; }
  room.act(p[2], { t: 'react', e: '💀' });
  room.act(p[2], { t: 'react', e: 'brzydkie słowo' });
  const msgs = room.chat.filter((m) => m.react);
  assert.deepEqual(msgs.map((m) => m.text), ['😂😂😂', '💀']);
  assert.ok(room.chat.every((m, i, a) => !i || m.n > a[i - 1].n));
  room.act(p[0], { t: 'start' });
  clock.t += 300;
  room.act(p[1], { t: 'react', e: '🐑' });
  assert.equal(room.chat.filter((m) => m.react).length, 2);
  assert.equal(fx.filter((e) => e.t === 'fx').length, 5);
});

test('pokój zapisany przez wersję 2.0 nadal się otwiera', () => {
  const { room, p, clock } = make(4);
  room.act(p[0], { t: 'start' });
  const old = room.snapshot();
  delete old.match; delete old.memory.blocked; delete old.g.rates; delete old.settings.match; delete old.settings.goalPoints;
  const copy = new Room({ code: 'TEST', now: () => clock.t }).restore(old);
  assert.equal(copy.settings.match, 'points');
  for (const id of p) copy.join(`token-000${p.indexOf(id)}`, '');
  ready(copy, p);
  copy.act(p[0], { t: 'skip' });
  copy.act(p[0], { t: 'skip' });
  assert.equal(copy.phase, 'result');
  assert.equal(copy.match.rounds, 1);
});

test('spadek dla następcy: bez tokenów i bez bieżącej rundy', () => {
  const { room, p } = make(4);
  room.players.forEach((x, i) => { x.hash = `hash${i}`; });
  room.players[2].score = 5;
  room.act(p[0], { t: 'start' });
  assert.equal(room.heir(), null, 'w trakcie rundy memory zna już hasło');
  room.act(p[0], { t: 'lobby' });
  const h = room.heir();
  const json = JSON.stringify(h);
  assert.ok(!json.includes('token-000'), 'w spadku są tokeny');
  room.settings.custom = 'Tajne hasło'; room.settings.useCustom = true;
  assert.ok(!JSON.stringify(room.heir()).includes('Tajne'), 'w spadku są własne hasła');
  assert.equal(h.players.length, 4);

  const clock = { t: 5_000_000 };
  const heir = new Room({ code: 'NOWY', now: () => clock.t }).inherit(h, 'nowy-token-1', 'hash1', 'Gracz1 zniknął.');
  assert.equal(heir.hostId, p[1], 'następca prowadzi pokój');
  assert.equal(heir.players.length, 4);
  assert.ok(heir.players.slice(1).every((x) => !x.online));
  assert.equal(heir.chat.at(-1).text, 'Gracz1 zniknął.');
  // Gracz wraca z tym samym tokenem: nowy gospodarz zna tylko skrót.
  assert.deepEqual(heir.join('token-0002', 'Ktoś', 'lis', 'hash2'), { id: p[2] });
  assert.equal(heir.get(p[2]).score, 5);
  assert.equal(heir.get(p[2]).nick, 'Gracz3');
  // Cudzy token z tym samym skrótem już nie przejdzie, bo miejsce ma prawdziwy token.
  assert.notDeepEqual(heir.join('obcy-token-9', 'Ktoś', 'lis', 'hash9'), { id: p[2] });
  // Nowe id nie zderzają się ze starymi.
  assert.ok(!p.includes(heir.join('token-nowy-1', 'Nowy', 'lis', 'hashN').id));
});

test('spadek bez śmieci: inherit naprawia złe dane', () => {
  const room = new Room({ code: 'X', now: () => 1 }).inherit({ players: [null, { id: 3 }, { id: 'p1', hash: 'a', nick: '<b>'.repeat(20), score: -4 }], settings: 'zły', memory: { blocked: [1, 'jedzenie|Pizza'] } }, 'tokentoken', 'b');
  assert.equal(room.players.length, 2);
  assert.equal(room.hostId, room.players.find((x) => x.hash === 'b').id);
  assert.equal(room.players.find((x) => x.id === 'p1').score, 0);
  assert.deepEqual(room.memory.blocked, ['jedzenie|Pizza']);
  assert.equal(room.settings.time, 180);
});

test('wspólne odrzucone hasła: scalane bez powtórek i z limitem', () => {
  const { room } = make(3);
  room.addBlocked(['a|1', 'a|2']);
  room.addBlocked(['a|2', 'a|3', 7, 'x'.repeat(200)]);
  assert.deepEqual(room.memory.blocked, ['a|1', 'a|2', 'a|3']);
  room.addBlocked(Array.from({ length: 700 }, (_, i) => `b|${i}`));
  assert.equal(room.memory.blocked.length, 500);
});

test('telewizor widzi tyle co widz: bez ról', () => {
  const { room, p } = make(4);
  room.act(p[0], { t: 'start' });
  const v = room.view('tv');
  assert.equal(v.role, null);
  assert.ok(!JSON.stringify(v).includes(room.round.word.w));
  assert.equal(room.act('tv', { t: 'start' }), undefined);
});
