import test from 'node:test'; import assert from 'node:assert'; import { combine, merge } from '../src/services/merge'; import { initial } from '../src/store';
test('synchronisation : deux appareils fusionnent sans perte', () => { const b: any = { attempts: [], cards: {}, sessions: [], exams: [], badges: [], claimed: [], xp: 0, stage: 1, onboarded: true, updatedAt: 1, name: 'a' };
  const A = { ...b, attempts: [{ q: '1', at: 1 }, { q: '2', at: 2 }], xp: 50, cards: { c: { id: 'c', last: 9 } } }, B = { ...b, name: 'b', updatedAt: 5, attempts: [{ q: '2', at: 2 }, { q: '3', at: 3 }], cards: { c: { id: 'c', last: 4 } }, stage: 2 };
  for (const m of [merge(A, B), merge(B, A)]) { assert.equal(m.attempts.length, 3); assert.equal(m.name, 'b'); assert.equal(m.cards.c.last, 9); assert.equal(m.stage, 2); assert.equal(m.xp, 50); } });

test('connexion : réglages du compte sur un nouvel appareil, jamais de mélange entre deux comptes', () => {
  const blank = initial(), mine = { ...blank, name: 'neuf', points: 510, updatedAt: 9 }, saved = { ...blank, name: 'compte', points: 700, updatedAt: 5 };
  const first = combine(mine, saved, null, 'a', blank); assert.equal(first.name, 'compte'); assert.equal(first.points, 700);
  assert.equal(combine(mine, saved, 'a', 'a', blank).name, 'neuf'); assert.equal(combine(mine, null, null, 'a', blank).points, 510);
  assert.equal(combine(mine, null, 'b', 'a', blank).points, 500); assert.equal(combine(mine, saved, 'b', 'a', blank).name, 'compte');
});
