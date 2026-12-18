import type { Attempt, Cause, SessionLog } from '../types';
import { PART_INFO } from '../content';
export const STEPS = [30, 45, 60, 75, 90, 120];
const acc = (xs: Attempt[]) => xs.length ? xs.filter(a => a.ok).length / xs.length : null;

/** Premier tiers contre dernier tiers d'une séance. */
export function drift(xs: Attempt[]) {
  if (xs.length < 9) return { early: null, late: null, msEarly: 0, msLate: 0 };
  const k = Math.floor(xs.length / 3), a = xs.slice(0, k), b = xs.slice(-k), avg = (l: Attempt[]) => l.reduce((s, x) => s + x.ms, 0) / l.length;
  return { early: acc(a), late: acc(b), msEarly: avg(a), msLate: avg(b) };
}
/** Une durée est « tenue » si la précision reste bonne jusqu'au bout. Le temps passé seul ne compte pas. */
export const held = (s: SessionLog) => s.early != null && s.late != null && s.ok / s.n >= .6 && s.late >= s.early - .1;
export function endurance(sessions: SessionLog[]) {
  const ok = sessions.filter(held); const best = ok.reduce((m, s) => Math.max(m, s.minutes), 0);
  const reached = STEPS.filter(x => best >= x * .95); const next = STEPS[reached.length] ?? 120;
  const last = sessions.filter(s => s.early != null).slice(-5);
  const keep = last.length ? last.reduce((t, s) => t + Math.min(1, s.late! / Math.max(.01, s.early!)), 0) / last.length : null;
  return { best: Math.round(best), reached: reached.length, next, keep, pct: Math.min(1, best / 120) };
}
/** Heuristique transparente : l'utilisateur peut corriger la cause proposée. */
export function diagnose(a: Omit<Attempt, 'cause'>, ctx: { skillRate?: number; skillN?: number; session: Attempt[] }): Cause {
  const target = PART_INFO[a.part].target * 1000;
  if (a.choice == null) return 'temps';
  if (PART_INFO[a.part].section === 'R' && a.ms < target * .25) return 'lecture';
  if (a.minute >= 35 && ctx.session.length >= 18) { const d = drift(ctx.session); if (d.early != null && d.late! < d.early - .2) return 'fatigue'; }
  if ((ctx.skillRate ?? 0) >= .8 && (ctx.skillN ?? 0) >= 5) return 'distraction';
  return 'connaissance';
}
export const CAUSE: Record<Cause, { label: string; advice: string }> = {
  connaissance: { label: 'Notion à apprendre', advice: 'La règle ou le mot manquait. La fiche créée reviendra au bon moment.' },
  lecture: { label: 'Lecture trop rapide', advice: 'Réponse donnée très vite. Relisez la question jusqu’au dernier mot avant de choisir.' },
  distraction: { label: 'Inattention', advice: 'Vous réussissez d’habitude ce type de question. Une respiration, puis la suivante.' },
  temps: { label: 'Gestion du temps', advice: 'Question sans réponse. Cochez toujours : une erreur ne retire aucun point.' },
  fatigue: { label: 'Fatigue', advice: 'Votre précision baisse en fin de séance. C’est ce que le travail d’endurance corrige.' },
};
export const FOCUS = [
  { t: 'Remise à zéro', d: 'Regard au loin, trois respirations : inspirez 4 secondes, expirez 6 secondes.', s: 30 },
  { t: 'Une seule question', d: 'Pour le prochain bloc, ne pensez ni au score ni à la précédente. Seule la question affichée existe.', s: 20 },
  { t: 'Relâcher', d: 'Desserrez la mâchoire, baissez les épaules, posez les pieds à plat. La tension coûte de l’attention.', s: 20 },
  { t: 'Règle de la minute', d: 'Au-delà d’une minute sur une question, choisissez votre meilleure hypothèse et avancez sans regret.', s: 15 },
  { t: 'Anticiper', d: 'Avant chaque audio, lisez la question et repérez un mot : qui, quand, où, pourquoi.', s: 15 },
];
