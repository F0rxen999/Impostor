import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, parseCustom } from '../../js/words.js';
import { PAIRS } from '../../js/pairs.js';
import * as E from '../../js/engine.js';

const ids = (n) => Array.from({ length: n }, (_, i) => `p${i + 1}`);
const mem = () => ({ used: [], blocked: [], impostors: [] });
const S = (o = {}) => E.cleanSettings({ ...E.DEFAULT_SETTINGS, ...o });
const round = (o = {}) => ({ ids: ids(5), order: ids(5), word: { w: 'Pizza', h: 'Karton', e: '📦', cat: 'Jedzenie' }, decoy: null, impostors: ['p1'], wild: null, blind: false, hint: 'word', showCat: true, ...o });

test('baza haseł jest kompletna i bez śmieci', () => {
  let n = 0;
  for (const c of CATEGORIES) {
    assert.ok(c.words.length >= 30, `${c.name}: za mało haseł`);
    const seen = new Set();
    for (const { w, h, e } of c.words) {
      n++;
      assert.ok(w && h && e, `${c.name}: niepełny wpis "${w}"`);
      assert.ok(!/�/.test(w + h + e), `${c.name}: zepsuty znak w "${w}"`);
      assert.ok(!seen.has(w.toLowerCase()), `${c.name}: powtórka "${w}"`);
      assert.ok(!E.guessMatches(h, w), `${c.name}: podpowiedź zdradza "${w}"`);
      assert.ok(w.length <= 32 && h.length <= 26, `${c.name}: za długie "${w} / ${h}"`);
      seen.add(w.toLowerCase());
    }
  }
  assert.ok(n >= 900, `tylko ${n} haseł`);
});

test('runda ma właściwą liczbę impostorów i nie zdradza hasła impostorowi', () => {
  for (let i = 0; i < 500; i++) {
    const n = 3 + (i % 10);
    const r = E.createRound(ids(n), S({ wild: true, impostors: 3 }), mem());
    assert.equal(r.impostors.length, E.maxImpostors(n));
    assert.equal(new Set(r.impostors).size, r.impostors.length);
    assert.ok(!r.impostors.includes(r.wild.owner));
    if (r.wild.kind === 'detective') assert.ok(!r.impostors.includes(r.wild.target) && r.wild.target !== r.wild.owner);
    for (const id of r.impostors) {
      const role = E.roleFor(r, id);
      assert.equal(role.word, undefined);
      assert.ok(!JSON.stringify(role).includes(`"${r.word.w}"`));
    }
  }
});

test('wyłączona podpowiedź i kategoria naprawdę znikają', () => {
  const role = E.roleFor(round({ hint: 'none', showCat: false }), 'p1');
  assert.equal(role.hint, null);
  assert.equal(role.cat, null);
});

test('w trybie w ciemno karta impostora wygląda jak każda inna', () => {
  for (let i = 0; i < 100; i++) {
    const r = E.createRound(ids(5), S({ blind: true }), mem());
    const a = E.roleFor(r, r.impostors[0]);
    const b = E.roleFor(r, r.ids.find((x) => !r.impostors.includes(x)));
    assert.deepEqual(Object.keys(a), Object.keys(b));
    assert.equal(a.cat, b.cat);
    assert.notEqual(a.word, b.word);
  }
});

test('hasła się nie powtarzają, dopóki pula się nie skończy', () => {
  const s = S({ cats: ['jedzenie'] });
  const m = mem();
  const total = E.wordPool(s).length;
  const seen = new Set();
  for (let i = 0; i < total; i++) seen.add(E.createRound(ids(3), s, m).word.w);
  assert.equal(seen.size, total);
  E.createRound(ids(3), s, m);
  assert.equal(m.used.length, 1);
});

test('impostor losuje się w miarę równo, ale bez gwarancji nietykalności', () => {
  const m = mem();
  const hits = {};
  let repeats = 0;
  let last;
  for (let i = 0; i < 4000; i++) {
    const [x] = E.createRound(ids(4), S(), m).impostors;
    hits[x] = (hits[x] || 0) + 1;
    if (x === last) repeats++;
    last = x;
  }
  for (const h of Object.values(hits)) assert.ok(h > 850 && h < 1150, JSON.stringify(hits));
  assert.ok(repeats > 100 && repeats < 800, `powtórek: ${repeats}`);
});

test('liczenie głosów: większość, remis, burmistrz, dwóch impostorów', () => {
  const r = round();
  assert.deepEqual(E.tally(r, { p2: ['p1'], p3: ['p1'], p1: ['p2'] }).out, ['p1']);
  assert.deepEqual(E.tally(r, { p2: ['p1'], p1: ['p2'] }).out, []);
  assert.deepEqual(E.tally(r, {}).out, []);
  assert.deepEqual(E.tally(round({ wild: { kind: 'mayor', owner: 'p2' } }), { p2: ['p1'], p1: ['p2'] }).out, ['p1']);
  const two = round({ ids: ids(6), impostors: ['p1', 'p2'] });
  assert.deepEqual(E.tally(two, { p3: ['p1', 'p2'], p4: ['p1', 'p2'], p5: ['p1', 'p3'] }).out, ['p1', 'p2']);
  assert.deepEqual(E.tally(two, { p3: ['p1', 'p2'], p4: ['p1', 'p3'] }).out, ['p1']);
});

test('punkty za każde zakończenie', () => {
  const votes = { p2: ['p1'], p3: ['p1'], p4: ['p2'] };
  assert.deepEqual(E.settle(round(), { out: ['p1'], votes }), { winner: 'crew', reason: 'caught', pts: { p1: 0, p2: 2, p3: 2, p4: 1, p5: 1 } });
  assert.equal(E.settle(round(), { out: ['p1'], guessed: 'p1' }).pts.p1, 2);
  assert.deepEqual(E.settle(round(), { out: [] }).reason, 'tie');
  assert.equal(E.settle(round(), { out: ['p2'] }).pts.p1, 3);
  const j = E.settle(round({ wild: { kind: 'jester', owner: 'p2' } }), { out: ['p2'] });
  assert.equal(j.winner, 'jester');
  assert.equal(j.pts.p1, 0);
  assert.equal(E.settle(round({ wild: { kind: 'sniper', owner: 'p2' } }), { shot: { by: 'p2', target: 'p1' } }).pts.p2, 3);
  assert.equal(E.settle(round({ wild: { kind: 'sniper', owner: 'p2' } }), { shot: { by: 'p2', target: 'p3' } }).winner, 'impostor');
  assert.equal(E.settle(round({ wild: { kind: 'lawyer', owner: 'p2', target: 'p1' } }), { out: [] }).pts.p2, 2);
  const two = round({ ids: ids(6), impostors: ['p1', 'p2'] });
  const part = E.settle(two, { out: ['p1'] });
  assert.equal(part.reason, 'partial');
  assert.equal(part.pts.p1, 0);
  assert.equal(part.pts.p2, 3);
});

test('zgadywanie wybacza ogonki i literówki, ale nie wszystko', () => {
  assert.ok(E.guessMatches('rosol', 'Rosół'));
  assert.ok(E.guessMatches('  ŻABKA!', 'Żabka'));
  assert.ok(E.guessMatches('minecraf', 'Minecraft'));
  assert.ok(E.guessMatches('Lewandowski', 'Robert Lewandowski'));
  assert.ok(!E.guessMatches('kot', 'Koń'));
  assert.ok(!E.guessMatches('', 'Kot'));
  assert.ok(!E.guessMatches('Wiedźmin 2', 'Wiedźmin 3'));
});

test('własne hasła i niemowa', () => {
  assert.deepEqual(parseCustom('Ala - kot\n\nala\nPlan B'), [{ w: 'Ala', h: 'kot', e: '' }, { w: 'Plan B', h: '', e: '' }]);
  assert.ok(E.emojiOnly('🐑🦊') && E.emojiOnly('👨‍👩‍👦 ❤️'));
  assert.ok(!E.emojiOnly('123') && !E.emojiOnly('tak 🐑') && !E.emojiOnly(' '));
});

test('ustawienia ze śmieciami są naprawiane', () => {
  const s = E.cleanSettings({ cats: ['jedzenie', 'hack', 'jedzenie'], time: 'x', impostors: 99, hint: {}, wild: 'yes' });
  assert.deepEqual(s.cats, ['jedzenie']);
  assert.equal(s.time, 180);
  assert.equal(s.impostors, 3);
  assert.equal(s.hint, 'both');
  assert.equal(s.wild, false);
  assert.ok(E.settingsProblem(S({ cats: [] })));
});

test('pary do trybu w ciemno istnieją, nie powtarzają się i wystarczy ich na wieczór', () => {
  for (const [id, groups] of Object.entries(PAIRS)) {
    const words = new Set(CATEGORIES.find((c) => c.id === id).words.map((w) => w.w));
    const seen = new Set();
    for (const g of groups) {
      assert.ok(g.length >= 2, `${id}: samotne ${g}`);
      for (const w of g) {
        assert.ok(words.has(w), `${id}: nie ma hasła "${w}"`);
        assert.ok(!seen.has(w), `${id}: "${w}" w dwóch grupach`);
        seen.add(w);
      }
    }
  }
  for (const c of CATEGORIES) assert.ok(E.wordPool(S({ cats: [c.id], blind: true })).length >= 20, `${c.name}: za mało par`);
  for (let i = 0; i < 300; i++) {
    const { word, decoy } = E.drawWord(S({ cats: ['jedzenie'], blind: true }));
    assert.ok(PAIRS.jedzenie.some((g) => g.includes(word.w) && g.includes(decoy.w)));
    assert.notEqual(word.w, decoy.w);
  }
  assert.ok(E.settingsProblem(S({ cats: ['jedzenie'], blind: true, useCustom: true, custom: 'Jedno' })));
  assert.equal(E.settingsProblem(S({ cats: ['jedzenie'], blind: true, useCustom: true, custom: 'Jedno\nDwa' })), null);
});

test('odrzucone hasła nie wypadają, chyba że nie ma nic innego', () => {
  const s = S({ cats: ['jedzenie'] });
  const all = E.wordPool(s).map((w) => w.key);
  const left = all[7];
  for (let i = 0; i < 40; i++) assert.equal(E.drawWord(s, [], all.filter((k) => k !== left)).word.key, left);
  assert.ok(E.drawWord(s, [], all).word);
});

test('zestawy zasad są poprawne i rozpoznawalne', () => {
  for (const p of E.PRESETS) {
    const s = S({ ...p.set });
    assert.equal(E.activePreset(s), p.id);
    assert.equal(E.settingsProblem(s), null);
  }
  assert.equal(E.activePreset(S({ time: 30 })), null);
});

test('koniec meczu, miejsca i tytuły', () => {
  assert.ok(!E.matchOver(S({ match: 'free' }), [99], 99));
  assert.ok(E.matchOver(S({ match: 'points', goalPoints: 10 }), [3, 10], 1));
  assert.ok(!E.matchOver(S({ match: 'points', goalPoints: 10 }), [], 1));
  assert.ok(E.matchOver(S({ match: 'rounds', goalRounds: 3 }), [0], 3));
  const stats = {};
  E.addStats(stats, round(), { out: ['p2'], votes: { p2: ['p3'], p3: ['p2'], p4: ['p2'], p5: ['p1'] } });
  assert.equal(stats.p1.escapes, 1);
  assert.equal(stats.p2.framed, 2);
  assert.equal(stats.p5.hits, 1);
  E.addStats(stats, round(), { out: [], shot: { by: 'p2', target: 'p1' }, votes: {} });
  assert.equal(stats.p1.escapes, 1, 'zastrzelony nie uciekł');
  const pod = E.podium([{ id: 'p1', score: 5 }, { id: 'p2', score: 7 }, { id: 'p3', score: 5 }, { id: 'p5', score: 1 }], stats);
  assert.deepEqual(pod.places.map((p) => [p.id, p.place]), [['p2', 1], ['p1', 2], ['p3', 2], ['p5', 4]]);
  assert.equal(new Set(pod.awards.map((a) => a.id)).size, pod.awards.length);
  assert.deepEqual(E.podium([{ id: 'x', score: 0 }], {}).awards, []);
});

test('impostor dostaje słowo i emoji, a nigdy nie zaczyna', () => {
  const both = E.roleFor(round({ hint: 'both' }), 'p1');
  assert.deepEqual([both.hint, both.emoji, both.hintType], ['Karton', '📦', 'word']);
  const emoji = E.roleFor(round({ hint: 'emoji' }), 'p1');
  assert.deepEqual([emoji.hint, emoji.emoji, emoji.hintType], ['📦', undefined, 'emoji']);
  const own = E.roleFor(round({ hint: 'both', word: { w: 'Wujek', h: 'Wesele', e: '', cat: 'Własne' } }), 'p1');
  assert.deepEqual([own.hint, own.emoji], ['Wesele', undefined]);
  assert.deepEqual(E.pickStarter(['a', 'b', 'c', 'd'], ['a', 'b'], ['c']), ['d', 'a', 'b', 'c'], 'kolejka obrócona, zaczyna ten, kto jeszcze nie zaczynał');
  for (let i = 0; i < 300; i++) {
    const r = E.createRound(['a', 'b', 'c', 'd', 'e', 'f'], E.cleanSettings({ impostors: 2 }), { used: [], impostors: [] });
    assert.ok(!r.impostors.includes(r.order[0]), 'impostor zaczyna');
    assert.equal(new Set(r.order).size, 6);
  }
});

test('zaczynający się zmieniają: nikt nie zaczyna dwa razy z rzędu', () => {
  for (let t = 0; t < 30; t++) {
    const memory = { used: [], impostors: [] };
    const firsts = [];
    for (let i = 0; i < 12; i++) firsts.push(E.createRound(['a', 'b', 'c'], E.DEFAULT_SETTINGS, memory).order[0]);
    firsts.forEach((x, i) => assert.notEqual(x, firsts[i - 1], `ta sama osoba zaczyna dwa razy: ${firsts}`));
  }
  // Przy czterech osobach każdy zaczyna, zanim ktoś zacznie drugi raz (o ile nie jest akurat impostorem).
  const memory = { used: [], impostors: [] };
  const firsts = Array.from({ length: 40 }, () => E.createRound(['a', 'b', 'c', 'd'], E.DEFAULT_SETTINGS, memory).order[0]);
  for (const id of ['a', 'b', 'c', 'd']) assert.ok(firsts.filter((x) => x === id).length >= 7, `${id} prawie nie zaczyna: ${firsts}`);
});
