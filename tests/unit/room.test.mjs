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
