import type { Attempt, ExamResult, Part, Skill } from '../types';
import { PARTS } from '../types';
import { PART_INFO } from '../content';

export const DAY = 864e5;
/** Table de conversion APPROCHÉE (bonnes réponses sur 100 → points). ETS ne publie pas de table fixe :
 *  elle varie d'une session à l'autre. Ces points sont volontairement prudents dans le haut de l'échelle. */
const TABLE = {
  L: [[0, 5], [20, 80], [40, 195], [50, 250], [60, 305], [70, 360], [80, 410], [90, 465], [97, 495], [100, 495]],
  R: [[0, 5], [20, 50], [40, 150], [50, 205], [60, 265], [70, 320], [80, 375], [90, 435], [100, 495]],
} as const;
export function scaled(raw: number, s: 'L' | 'R') {
  const t = TABLE[s]; const x = Math.max(0, Math.min(100, raw));
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = [t[i - 1], t[i]]; return Math.round((a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) / 5) * 5; }
  return 495;
}

/** Poids : récence (demi-vie 21 jours) et nouveauté (une question déjà vue pèse trois fois moins). */
export function weigh(attempts: Attempt[], now = Date.now()) {
  const seen = new Set<string>();
  return [...attempts].sort((a, b) => a.at - b.at).map(a => { const again = seen.has(a.q); seen.add(a.q); return { a, w: Math.pow(.5, (now - a.at) / (21 * DAY)) * (again ? .35 : 1) }; });
}
export type Rate = { p: number; n: number };
const rate = (xs: { a: Attempt; w: number }[], prior: number, k = 4): Rate => {
  let s = 0, n = 0; xs.slice(-80).forEach(({ a, w }) => { n += w; if (a.ok) s += w; });
  return { p: (s + prior * k) / (n + k), n };
};
export const priorFrom = (known: number | null) => known ? Math.max(.3, Math.min(.95, .3 + known / 990 * .66)) : .5;

export type Estimate = { L: number; R: number; total: number; margin: number; ready: boolean; parts: Record<Part, Rate>; n: number };
export function estimate(attempts: Attempt[], known: number | null = null, now = Date.now()): Estimate {
  const w = weigh(attempts, now), prior = priorFrom(known);
  const parts = {} as Record<Part, Rate>; const raw = { L: 0, R: 0 };
  for (const p of PARTS) { parts[p] = rate(w.filter(x => x.a.part === p), prior); raw[PART_INFO[p].section] += parts[p].p * PART_INFO[p].n; }
  const n = w.reduce((s, x) => s + x.w, 0);
  const L = scaled(raw.L, 'L'), R = scaled(raw.R, 'R');
  return { L, R, total: L + R, margin: Math.round(Math.min(200, Math.max(35, 560 / Math.sqrt(n + 1))) / 5) * 5, ready: n >= 12, parts, n };
}
export type SkillState = 'nouveau' | 'fragile' | 'progres' | 'maitrise';
export type SkillRate = Rate & { skill: Skill; part: Part; state: SkillState };
export function skills(attempts: Attempt[], now = Date.now()): SkillRate[] {
  const m = new Map<Skill, { a: Attempt; w: number }[]>();
  weigh(attempts, now).forEach(x => { const l = m.get(x.a.skill); l ? l.push(x) : m.set(x.a.skill, [x]); });
  return [...m].map(([skill, xs]) => { const r = rate(xs, .5, 2); return { skill, part: xs[xs.length - 1].a.part, ...r, state: (xs.length < 3 ? 'nouveau' : r.p < .6 ? 'fragile' : r.p >= .8 && xs.length >= 6 ? 'maitrise' : 'progres') as SkillState }; });
}
export function examScore(answers: Record<string, number | null>, qs: { id: string; part: Part; answer: number }[], times: Record<string, number>) {
  const byPart: ExamResult['byPart'] = {}; let l = 0, r = 0, ln = 0, rn = 0;
  for (const q of qs) {
    const b = (byPart[q.part] ??= { ok: 0, n: 0, ms: 0 }); const ok = answers[q.id] === q.answer;
    b.n++; b.ms += times[q.id] ?? 0; if (ok) b.ok++;
    if (PART_INFO[q.part].section === 'L') { ln++; if (ok) l++; } else { rn++; if (ok) r++; }
  }
  const L = ln ? scaled(l / ln * 100, 'L') : 0, R = rn ? scaled(r / rn * 100, 'R') : 0;
  return { L, R, total: L + R, byPart };
}
