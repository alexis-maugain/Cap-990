import type { Attempt, Group, Part, Plan, Skill, Slot } from '../types';
import { PARTS } from '../types';
import { BANK, getQ, PART_INFO, SKILL_LABEL } from '../content';
import { DAY, Estimate, estimate, scaled, skills, SkillRate } from './score';

export type Block = { kind: 'cards' | 'items' | 'focus' | 'errors'; minutes: number; parts?: Part[]; label: string; skill?: Skill };
export type Session = { title: string; objective: string; reason: string; minutes: number; blocks: Block[]; endurance?: boolean; diag?: boolean };
export type Focus = Slot['focus'];
const L: Part[] = [1, 2, 3, 4], R: Part[] = [5, 6, 7];

/** Points que rapporterait une partie si elle montait à 92 % de réussite. */
export function gain(e: Estimate, p: Part) {
  const s = PART_INFO[p].section, ps = PARTS.filter(x => PART_INFO[x].section === s);
  const raw = ps.reduce((t, x) => t + e.parts[x].p * PART_INFO[x].n, 0), up = raw + Math.max(0, .92 - e.parts[p].p) * PART_INFO[p].n;
  return Math.max(0, scaled(up, s) - scaled(raw, s));
}
const OBJ: Record<Part, string> = {
  1: 'Distinguer état et action en cours sur une photo', 2: 'Reconnaître les réponses indirectes et les pièges sonores', 3: 'Suivre une conversation et repérer la décision finale',
  4: 'Extraire but, détail et consigne d’un exposé', 5: 'Choisir la bonne forme en 20 secondes, avec la règle', 6: 'Relier chaque phrase à son contexte', 7: 'Prouver chaque réponse par une ligne du texte',
};
export function ranked(e: Estimate, focus: Focus = 'mixte') { return (focus === 'listening' ? L : focus === 'reading' ? R : PARTS).map(p => ({ p, gain: gain(e, p) })).sort((a, b) => b.gain - a.gain); }

export function buildSession(minutes: number, focus: Focus, attempts: Attempt[], known: number | null, only?: Part): Session {
  const e = estimate(attempts, known), rk = only ? [{ p: only, gain: gain(e, only) }] : ranked(e, focus);
  const [a, b = a] = rk, rest = only ? [only] : rk.slice(0, 4).map(x => x.p);
  const ac = Math.round(e.parts[a.p].p * 100), errs = Object.keys(lastWrong(attempts)).length > 2;
  const blocks: Block[] = []; let left = minutes;
  const add = (k: Block['kind'], m: number, label: string, parts?: Part[]) => { m = Math.min(m, left); if (m > 0) { blocks.push({ kind: k, minutes: m, label, parts }); left -= m; } };
  if (!only) add('cards', Math.max(4, Math.round(minutes * .14)), 'Fiches du jour');
  add('items', Math.round(minutes * (only ? .8 : .38)), `Part ${a.p} : ${PART_INFO[a.p].fr}`, [a.p]);
  if (minutes >= 60) add('focus', 1, 'Pause attention');
  if (errs) add('errors', Math.round(minutes * .14), 'Vos erreurs passées', only ? [only] : focus === 'listening' ? [...L] : focus === 'reading' ? [...R] : undefined);
  if (b.p !== a.p) add('items', Math.round(minutes * .24), `Part ${b.p} : ${PART_INFO[b.p].fr}`, [b.p]);
  add('items', left, only ? `Part ${only}, suite` : 'Mélange adaptatif', rest);
  return { title: only ? `Part ${only}` : focus === 'listening' ? 'Séance Listening' : focus === 'reading' ? 'Séance Reading' : 'Séance mixte', objective: OBJ[a.p], minutes, blocks,
    reason: e.ready ? `La Part ${a.p} est à ${ac} % et pèse ${PART_INFO[a.p].n} questions : c’est là que vous avez le plus à gagner, jusqu’à ${a.gain} points.` : `Le coach vous connaît encore peu. Il commence par la Part ${a.p}, qui pèse ${PART_INFO[a.p].n} questions sur 200.` };
}
/** Séance ciblée : des questions du même type que celles qui échouent souvent. */
export const skillSession = (skill: Skill): Session => ({ title: SKILL_LABEL[skill], objective: 'Réussir 7 questions sur 8 de ce type', minutes: 12, reason: 'Ce type de question revient dans vos erreurs. On le travaille seul, avec la correction à chaque fois.', blocks: [{ kind: 'items', minutes: 12, label: SKILL_LABEL[skill], skill }] });
export const enduranceSession = (minutes: number): Session => ({ title: `Endurance ${minutes} min`, objective: 'Garder la même précision du début à la fin', minutes, endurance: true, reason: 'Aucune correction pendant l’effort, comme à l’examen. Seule la précision en fin de séance valide la durée.', blocks: [{ kind: 'items', minutes, parts: [...PARTS], label: 'Sans correction' }] });
export const diagSession: Session = { title: 'Diagnostic', objective: 'Situer votre niveau dans les sept parties', minutes: 15, diag: true, reason: 'Dix-neuf questions suffisent pour une première estimation, encore large.', blocks: [{ kind: 'items', minutes: 60, parts: [...PARTS], label: 'Diagnostic' }] };
export const DIAG_GROUPS = ['p1-1', 'p2-2', 'p2-11', 'p3-1', 'p4-4', 'p5-1', 'p5-6', 'p5-13', 'p5-26', 'p6-2', 'p7-4'];

/** Dernière tentative ratée par question. */
export function lastWrong(attempts: Attempt[]) { const last: Record<string, Attempt> = {}; attempts.forEach(a => { last[a.q] = a; }); return Object.fromEntries(Object.entries(last).filter(([, a]) => !a.ok)); }

export function pickNext(o: { parts?: Part[]; attempts: Attempt[]; used: Set<string>; known?: number | null; errors?: boolean; skill?: string; bank?: Group[]; now?: number }): Group | null {
  const now = o.now ?? Date.now(), bank = o.bank ?? BANK; const e = estimate(o.attempts, o.known ?? null, now);
  const sk = new Map(skills(o.attempts, now).map(s => [s.skill, s])); const last = new Map<string, Attempt>(); o.attempts.forEach(a => last.set(a.q, a));
  let best: Group | null = null, bs = -1e9;
  for (const g of bank) {
    if (o.used.has(g.id) || (o.parts && !o.parts.includes(g.part))) continue;
    if (o.skill && !g.qs.some(q => q.skill === o.skill)) continue;
    const ls = g.qs.map(q => last.get(q.id)), wrong = ls.filter(a => a && !a.ok).length;
    if (o.errors && !wrong) continue;
    const seen = Math.max(0, ...ls.map(a => a?.at ?? 0)), p = e.parts[g.part].p, want = p < .55 ? 1.3 : p < .75 ? 2 : 2.6;
    let s = seen ? Math.min(2, (now - seen) / DAY / 7) + wrong / g.qs.length * 1.5 : 3;
    s += g.qs.reduce((t, q) => { const r = sk.get(q.skill); return t + (r ? (1 - r.p) * 2 : .9); }, 0) / g.qs.length;
    s -= Math.abs(g.qs.reduce((t, q) => t + q.diff, 0) / g.qs.length - want) * .7;
    if (s > bs) { bs = s; best = g; }
  }
  return best;
}
export function similar(qid: string, attempts: Attempt[], used: Set<string>): Group | null {
  const x = getQ(qid); if (!x) return null; const u = new Set([...used, x.g.id]);
  return pickNext({ parts: [x.g.part], skill: x.q.skill, attempts, used: u }) ?? pickNext({ skill: x.q.skill, attempts, used: u }) ?? pickNext({ parts: [x.g.part], skill: 'detail', attempts, used: u });
}
export type Advice = { title: string; why: string; part: Part; gain: number };
export function advice(attempts: Attempt[], known: number | null): Advice[] {
  const e = estimate(attempts, known), sk = skills(attempts);
  return ranked(e).slice(0, 3).map(({ p, gain }) => {
    const weak: SkillRate | undefined = sk.filter(s => s.n >= 1 && attempts.some(a => a.part === p && a.skill === s.skill)).sort((a, b) => a.p - b.p)[0];
    return { part: p, gain, title: weak && weak.p < .8 ? `Part ${p} : ${SKILL_LABEL[weak.skill]}` : `Part ${p} : ${PART_INFO[p].fr}`, why: `${Math.round(e.parts[p].p * 100)} % estimés sur ${PART_INFO[p].n} questions. Atteindre 92 % vaut jusqu’à ${gain} points.` };
  });
}
/** Parties déjà solides : le coach réduit leur volume. */
export const relaxed = (attempts: Attempt[], known: number | null) => { const e = estimate(attempts, known); return PARTS.filter(p => e.parts[p].p >= .85 && e.parts[p].n >= 8); };

export const dayKey = (t: number | Date) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const weekStart = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
export function dayPlan(plan: Plan, date: Date): { slots: Slot[]; exam: boolean } {
  const wd = date.getDay(); if (dayKey(date) > plan.examDate) return { slots: [], exam: false };
  if (wd === plan.examDay) return { slots: [], exam: true }; return { slots: plan.days.includes(wd) ? plan.slots : [], exam: false };
}
export function nextSlot(plan: Plan, now = new Date()): Slot { const h = now.getHours() * 60 + now.getMinutes(); const s = [...plan.slots].sort((a, b) => a.time.localeCompare(b.time)); return s.find(x => { const [H, M] = x.time.split(':').map(Number); return H * 60 + M + 120 > h; }) ?? s[s.length - 1]; }
export const daysLeft = (plan: Plan, now = Date.now()) => Math.max(0, Math.ceil((new Date(plan.examDate + 'T09:00').getTime() - now) / DAY));
