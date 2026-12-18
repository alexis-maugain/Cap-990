import test from 'node:test'; import assert from 'node:assert';
import { CORE, PART_INFO } from '../src/content'; import { CARDS } from '../src/content/cards'; import { PARTS } from '../src/types';
const qs = CORE.flatMap(g => g.qs);
test('un examen complet : 200 questions, répartition officielle', () => { assert.equal(qs.length, 200); for (const p of PARTS) assert.equal(qs.filter(q => q.part === p).length, PART_INFO[p].n, 'part ' + p); });
test('identifiants uniques', () => { assert.equal(new Set(qs.map(q => q.id)).size, 200); assert.equal(new Set(CARDS.map(c => c.id)).size, CARDS.length); });
test('choix distincts, une explication par mauvaise réponse', () => { for (const q of qs) { assert.equal(new Set(q.choices).size, q.choices.length, q.id); assert.ok(q.why && q.tip, q.id); q.choices.forEach((_, i) => assert.equal(i === q.answer, q.wrong[i] === '', q.id)); } });
test('bonnes réponses réparties entre A, B, C, D', () => { for (const n of [3, 4]) { const s = qs.filter(q => q.choices.length === n), c = Array(n).fill(0); s.forEach(q => c[q.answer]++); console.log(n, c); c.forEach(x => assert.ok(x > s.length / n * .6 && x < s.length / n * 1.5)); } });
test('la bonne réponse n’est pas trahie par sa longueur', () => { const s = qs.filter(q => q.part > 2); const longest = s.filter(q => q.choices.every((c, i) => i === q.answer || c.length < q.choices[q.answer].length)).length; console.log('plus longue', longest, '/', s.length); assert.ok(longest / s.length < .34); });
test('cartes à trou : le trou et la réponse existent', () => { for (const c of CARDS) assert.equal(!!c.cloze, !!c.ex?.includes('___'), c.id); });
