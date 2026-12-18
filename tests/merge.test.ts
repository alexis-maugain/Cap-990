import test from 'node:test'; import assert from 'node:assert'; import { merge } from '../src/services/merge';
test('synchronisation : deux appareils fusionnent sans perte', () => { const b: any = { attempts: [], cards: {}, sessions: [], exams: [], badges: [], claimed: [], xp: 0, stage: 1, onboarded: true, updatedAt: 1, name: 'a' };
  const A = { ...b, attempts: [{ q: '1', at: 1 }, { q: '2', at: 2 }], xp: 50, cards: { c: { id: 'c', last: 9 } } }, B = { ...b, name: 'b', updatedAt: 5, attempts: [{ q: '2', at: 2 }, { q: '3', at: 3 }], cards: { c: { id: 'c', last: 4 } }, stage: 2 };
  for (const m of [merge(A, B), merge(B, A)]) { assert.equal(m.attempts.length, 3); assert.equal(m.name, 'b'); assert.equal(m.cards.c.last, 9); assert.equal(m.stage, 2); assert.equal(m.xp, 50); } });
