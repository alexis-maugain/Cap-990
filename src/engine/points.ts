/** Points Nilo : on part de 500 et on ne fait que monter. Ils récompensent des réussites, jamais le temps passé.
 *  Ils sont distincts du score TOEIC estimé (src/engine/score.ts). */
export const START = 500, STEP = 50;
export const POINTS = {
  ok: 1, fixed: 1, run: 3, runEvery: 5, recall: 1,
  lesson: 10, star: 5, video: 10, videoGreat: 5, session: 5,
  examFull: 40, examHalf: 20, day: 5, week: 20, badge: 10,
} as const;

export const evolutionOf = (points: number) => Math.max(0, Math.floor((points - START) / STEP));
export const pointsFor = (evolution: number) => START + evolution * STEP;
export const toNext = (points: number) => { const e = evolutionOf(points), into = points - pointsFor(e); return { evolution: e, into, left: STEP - into, pct: into / STEP, target: pointsFor(e + 1) }; };

/** Une bonne réponse. « already » : même question déjà réussie aujourd'hui, elle ne rapporte plus rien. */
export function answerPoints(o: { ok: boolean; already: boolean; wasWrong: boolean; run: number }) {
  if (!o.ok) return { points: 0, run: 0 };
  if (o.already) return { points: 0, run: o.run };
  const run = o.run + 1;
  return { points: POINTS.ok + (o.wasWrong ? POINTS.fixed : 0) + (run % POINTS.runEvery === 0 ? POINTS.run : 0), run };
}
/** Étoiles d'un niveau de leçon : 60 %, 80 %, 100 %. */
export const starsOf = (score?: number) => score == null ? 0 : score >= 1 ? 3 : score >= .8 ? 2 : score >= .6 ? 1 : 0;
/** Fin de leçon : le bonus vient de la progression, refaire une leçon acquise ne rapporte que ses nouvelles étoiles. */
export const lessonPoints = (before: number | undefined, score: number) => { const a = starsOf(before), b = starsOf(score); return (a === 0 && b > 0 ? POINTS.lesson : 0) + Math.max(0, b - Math.max(1, a)) * POINTS.star; };
export const videoPoints = (before: number | undefined, score: number) => (score >= .6 && (before ?? 0) < .6 ? POINTS.video : 0) + (score >= .9 && (before ?? 0) < .9 ? POINTS.videoGreat : 0);
/** Un examen rendu presque vide ne rapporte presque rien : le bonus complet demande la moitié de bonnes réponses. */
export const examPoints = (kind: 'full' | 'listening' | 'reading', ok: number, n: number) => Math.round((kind === 'full' ? POINTS.examFull : POINTS.examHalf) * Math.min(1, ok / Math.max(1, n / 2))) + Math.floor(ok / 10);
/** Séance d'entraînement menée sérieusement : au moins 10 questions et 60 % de réussite. */
export const sessionPoints = (ok: number, n: number) => n >= 10 && ok / n >= .6 ? POINTS.session : 0;
export const giftPoints = (streak: number) => 5 + Math.min(7, Math.max(0, streak));
