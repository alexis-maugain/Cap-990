// Génère des phrases de Part 5, puis les fait résoudre À L'AVEUGLE avant publication. Réservé à l'administrateur (en-tête x-admin-key).
import { admin, ask, json, parse } from '../_shared/util.ts';
const SKILLS = ['wordform', 'verb', 'connector', 'prep', 'pronoun', 'vocab'];
const GEN = `You write ORIGINAL TOEIC-style Part 5 items (incomplete sentences, business contexts). Never copy or imitate a known official item. Exactly one option must be defensible; every distractor must be clearly wrong for a statable reason. Options have similar length. Explanations are in French. Reply with JSON only:
{"items":[{"stem":"sentence with one _______","correct":"…","distractors":["…","…","…"],"why":"règle, en français","wrong":["pourquoi faux 1","2","3"],"tip":"astuce","diff":1}]}`;
const SOLVE = `You are a meticulous TOEIC examiner. Solve each item without any hint. List EVERY option that could be accepted by a careful native reader. Reply with JSON only: {"results":[{"i":0,"acceptable":["A"],"natural":true}]}`;
type Raw = { stem: string; correct: string; distractors: string[]; why: string; wrong: string[]; tip: string; diff: number };
const valid = (x: Raw) => typeof x?.stem === 'string' && x.stem.split('_______').length === 2 && x.distractors?.length === 3 && x.wrong?.length === 3 && new Set([x.correct, ...x.distractors].map(s => s.trim().toLowerCase())).size === 4 && !!x.why && !!x.tip;
Deno.serve(async req => {
  const key = Deno.env.get('ADMIN_KEY'); if (!key || req.headers.get('x-admin-key') !== key) return json({ error: 'auth' }, 401);
  const { skill = 'vocab', n = 8 } = await req.json().catch(() => ({})); if (!SKILLS.includes(skill)) return json({ error: 'skill' }, 400);
  const raw = (parse(await ask(GEN, `Write ${Math.min(12, n)} items testing: ${skill}. Mix difficulty 1 to 3.`, 6000)).items as Raw[]).filter(valid);
  const qs = raw.map(x => { const order = [0, 1, 2, 3].sort(() => Math.random() - .5), all = [x.correct, ...x.distractors], id = 'g5-' + crypto.randomUUID().slice(0, 8);
    return { id: id + '-1', part: 5, skill, diff: [1, 2, 3].includes(x.diff) ? x.diff : 2, stem: x.stem, choices: order.map(i => all[i]), answer: order.indexOf(0), why: x.why, wrong: order.map(i => i ? x.wrong[i - 1] : ''), tip: x.tip }; });
  const solved = parse(await ask(SOLVE, qs.map((q, i) => `#${i} ${q.stem}\n${q.choices.map((c, k) => `${'ABCD'[k]}. ${c}`).join('\n')}`).join('\n\n'), 3000)).results as { i: number; acceptable: string[]; natural: boolean }[];
  const rows = qs.map((q, i) => { const r = solved.find(s => s.i === i), ok = !!r?.natural && r.acceptable?.length === 1 && r.acceptable[0] === 'ABCD'[q.answer]; return { id: q.id.slice(0, -2), part: 5, payload: { id: q.id.slice(0, -2), part: 5, qs: [q] }, status: ok ? 'verified' : 'rejected', review: r ?? null }; });
  const { error } = await admin().from('items').insert(rows); if (error) return json({ error: error.message }, 500);
  return json({ generated: rows.length, verified: rows.filter(r => r.status === 'verified').length });
});
