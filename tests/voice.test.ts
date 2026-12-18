import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { allLines, clipKey, spoken } from '../src/engine/voice';
import { BANK } from '../src/content';

test('chaque réplique a son propre fichier', () => { const all = allLines(); const texts = new Set(all.map(l => `${l.v}|${l.t}`)); assert.equal(texts.size, all.length); assert.equal(new Set(all.map(clipKey)).size, texts.size); });
test('aucune voix ne manque et aucune n’est en trop (sinon : npm run voix)', () => {
  const have = new Set(fs.readdirSync('public/voix').filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4))), want = new Set(allLines().map(clipKey)), map = fs.readFileSync('src/services/clips.map.ts', 'utf8');
  assert.deepEqual([...want].filter(k => !have.has(k)), []); assert.deepEqual([...have].filter(k => !want.has(k)), []);
  assert.deepEqual([...want].filter(k => !map.includes(`'${k}'`)), []); for (const k of have) assert.ok(fs.statSync(`public/voix/${k}.mp3`).size > 1500, k);
});
test('les réponses des Parts 1 et 2 sont annoncées par leur lettre', () => {
  const p1 = BANK.find(g => g.part === 1)!, p2 = BANK.find(g => g.part === 2)!;
  assert.deepEqual(spoken(p1.lines!, 1).map(l => l.t.slice(0, 3)), ['A. ', 'B. ', 'C. ', 'D. ']); assert.deepEqual(spoken(p2.lines!, 2).slice(1).map(l => l.t.slice(0, 3)), ['A. ', 'B. ', 'C. ']);
});
