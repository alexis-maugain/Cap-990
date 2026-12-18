import type { Attempt, Best, CardState, ExamResult, Practice, SessionLog } from '../types';
import { NOTION, NOTIONS } from '../content/basics';
import { evolutionOf, START } from './points';
import { levelsOf, masteredNotions, progressOf } from './learn';
import { DAY, Estimate, SkillRate } from './score';
import { dayKey, weekStart } from './coach';
import { endurance } from './endurance';
import { status } from './srs';

/** XP : précision et progrès. Jamais de bonus de vitesse. */
export const xpFor = (a: Pick<Attempt, 'ok' | 'diff' | 'cause'>, wasWrong: boolean) => !a.ok ? 2 : 8 + a.diff * 2 + (wasWrong ? 8 : 0);
export const levelOf = (xp: number) => { let l = 1, need = 120, rest = xp; while (rest >= need) { rest -= need; l++; need = Math.round(120 * Math.pow(l, 1.25)); } return { level: l, into: rest, need }; };
/** Série indulgente : jusqu'à deux jours de repos d'affilée ne la cassent pas. */
export function streak(sessions: SessionLog[], now = Date.now()) {
  const days = [...new Set(sessions.map(s => dayKey(s.at)))].sort().reverse(); if (!days.length) return 0;
  const t = (k: string) => new Date(k + 'T12:00').getTime(); let prev = t(dayKey(now)), n = 0;
  for (const d of days) { if (Math.round((prev - t(d)) / DAY) > 3) break; n++; prev = t(d); } return n;
}
/** Jours calendaires strictement consécutifs, pour le succès « cinq jours de suite ». */
export function strictRun(sessions: SessionLog[]) { const t = [...new Set(sessions.map(s => dayKey(s.at)))].sort().map(k => new Date(k + 'T12:00').getTime()); let b = t.length ? 1 : 0, n = b; for (let i = 1; i < t.length; i++) { n = Math.round((t[i] - t[i - 1]) / DAY) === 1 ? n + 1 : 1; b = Math.max(b, n); } return b; }
export type Ctx = { practice?: Practice[]; lessons?: Record<string, Best>; videos?: Record<string, Best>; points?: number; attempts: Attempt[]; sessions: SessionLog[]; exams: ExamResult[]; cards: Record<string, CardState>; est: Estimate; skills: SkillRate[]; now?: number };
const bestExam = (c: Ctx) => Math.max(0, ...c.exams.filter(e => e.kind === 'full').map(e => e.total));
const mastered = (c: Ctx) => c.skills.filter(s => s.state === 'maitrise').length;
const recalled = (c: Ctx) => Object.values(c.cards).filter(s => ['acquise', 'maitrisee'].includes(status(s))).length;

const known = (c: Ctx) => ({ practice: c.practice ?? [], lessons: c.lessons ?? {} });
/** Mots appris : fiches de vocabulaire (leçons et vidéos) au moins reconnues après révision. */
export const wordsLearned = (cards: Record<string, CardState>) => Object.values(cards).filter(s => /^[wy]-/.test(s.id) && !['nouvelle', 'fragile'].includes(status(s))).length;
export const videosUnderstood = (v: Record<string, Best> = {}) => Object.values(v).filter(b => b.best >= .6).length;
const okAll = (c: Ctx) => c.attempts.filter(a => a.ok).length + (c.practice ?? []).filter(a => a.ok).length;
const levelsDone = (c: Ctx) => NOTIONS.reduce((t, n) => t + levelsOf(n).filter(l => (c.lessons?.[`${n.id}:${l}`]?.best ?? 0) >= .8).length, 0);

/** Rangs de navigation : la maîtrise réelle du TOEIC (compétences, examens, endurance). Distincts des évolutions, qui suivent les points. */
export const STAGES = [
  { name: 'Novice', line: 'Tout à découvrir.' }, { name: 'Matelot', line: 'Les premières compétences tiennent.' },
  { name: 'Timonier', line: 'Vous gardez le cap sur un examen entier.' }, { name: 'Second', line: 'Vous repérez les pièges avant qu’ils ne se referment.' }, { name: 'Commandant', line: 'Les sept parties sont maîtrisées. Cap sur 990.' },
];
export type Need = { label: string; have: number; goal: number };
export function needs(stage: number, c: Ctx): Need[] {
  const m = mastered(c), r = recalled(c), b = bestExam(c), h = endurance(c.sessions).best;
  const N: Record<number, Need[]> = {
    2: [{ label: 'Compétences maîtrisées', have: m, goal: 2 }, { label: 'Fiches rappelées de mémoire', have: r, goal: 10 }],
    3: [{ label: 'Compétences maîtrisées', have: m, goal: 6 }, { label: 'Examen blanc complet', have: b, goal: 600 }, { label: 'Fiches rappelées de mémoire', have: r, goal: 30 }],
    4: [{ label: 'Compétences maîtrisées', have: m, goal: 11 }, { label: 'Examen blanc complet', have: b, goal: 800 }, { label: 'Minutes d’endurance tenues', have: h, goal: 75 }],
    5: [{ label: 'Compétences maîtrisées', have: m, goal: 17 }, { label: 'Examen blanc complet', have: b, goal: 950 }, { label: 'Minutes d’endurance tenues', have: h, goal: 110 }],
  };
  return N[stage] ?? [];
}
export const stageOf = (c: Ctx, current: number) => { let s = current; while (s < 5 && needs(s + 1, c).every(n => n.have >= n.goal)) s++; return s; };
export const stagePct = (c: Ctx, stage: number) => { const n = needs(stage + 1, c); return n.length ? n.reduce((t, x) => t + Math.min(1, x.have / x.goal), 0) / n.length : 1; };

export type Badge = { id: string; name: string; desc: string; pct: (c: Ctx) => number; skin?: string };
const run = (c: Ctx) => { let b = 0, n = 0; c.attempts.forEach(a => { n = a.ok ? n + 1 : 0; b = Math.max(b, n); }); return b; };
const fixed = (c: Ctx) => { const w = new Set<string>(), f = new Set<string>(); c.attempts.forEach(a => { if (!a.ok) w.add(a.q); else if (w.has(a.q)) f.add(a.q); }); return f.size; };
const partOk = (p: number, n: number) => (c: Ctx) => { const x = c.attempts.filter(a => a.part === p); const l = x.slice(-n); return Math.min(x.length / n, 1) * (l.length ? Math.min(1, l.filter(a => a.ok).length / l.length / .85) : 0); };
export const BADGES: Badge[] = [
  { id: 'first', name: 'Premier souffle', desc: 'Terminer une séance', pct: c => c.sessions.length },
  { id: 'run10', name: 'Dix d’affilée', desc: '10 bonnes réponses de suite', pct: c => run(c) / 10 },
  { id: 'run25', name: 'Sans faute', desc: '25 bonnes réponses de suite', pct: c => run(c) / 25, skin: 'minuit' },
  { id: 'fix10', name: 'Revanche', desc: 'Réussir 10 questions autrefois ratées', pct: c => fixed(c) / 10, skin: 'corail' },
  { id: 'ear', name: 'Oreille fine', desc: '85 % sur 25 questions de Part 2', pct: partOk(2, 25) },
  { id: 'gram', name: 'Grammaire nette', desc: '85 % sur 30 questions de Part 5', pct: partOk(5, 30) },
  { id: 'proof', name: 'Preuves à l’appui', desc: '85 % sur 40 questions de Part 7', pct: partOk(7, 40), skin: 'ecume' },
  { id: 'mem30', name: 'De mémoire', desc: '30 fiches rappelées sans aide', pct: c => recalled(c) / 30 },
  { id: 'mem80', name: 'Ancrage', desc: '80 fiches rappelées sans aide', pct: c => recalled(c) / 80, skin: 'nacre' },
  { id: 'week', name: 'Sept jours de mer', desc: 'Une série de 7 jours d’entraînement', pct: c => streak(c.sessions, c.now) / 7 },
  { id: 'h60', name: 'Une heure pleine', desc: 'Tenir 60 minutes sans baisse', pct: c => endurance(c.sessions).best / 57 },
  { id: 'h120', name: 'Grand large', desc: 'Tenir 2 heures sans baisse', pct: c => endurance(c.sessions).best / 110, skin: 'abysse' },
  { id: 'exam', name: 'Baptême', desc: 'Terminer un examen blanc complet', pct: c => c.exams.filter(e => e.kind === 'full').length },
  { id: 'e900', name: 'Au-dessus de 900', desc: 'Un examen blanc à 900 ou plus', pct: c => bestExam(c) / 900 },
  { id: 'ex10', name: 'Bien parti', desc: '10 exercices réussis', pct: c => okAll(c) / 10 },
  { id: 'd5', name: 'Cinq jours de suite', desc: 'S’entraîner 5 jours consécutifs', pct: c => strictRun(c.sessions) / 5 },
  { id: 'lesson10', name: 'Bonnes bases', desc: '10 niveaux de leçon réussis à 80 %', pct: c => levelsDone(c) / 10 },
  { id: 'basicsA1', name: 'A1 bouclé', desc: 'Maîtriser toutes les notions A1', pct: c => { const l = NOTIONS.filter(n => n.cefr === 'A1'); return l.filter(n => progressOf(n, known(c)).state === 'maitrise').length / l.length; } },
  { id: 'notion20', name: 'Vingt notions', desc: 'Maîtriser 20 notions des bases', pct: c => masteredNotions(known(c)).length / 20 },
  { id: 'vid1', name: 'Première séance', desc: 'Comprendre une vidéo (60 % au quiz)', pct: c => videosUnderstood(c.videos) },
  { id: 'vid10', name: 'Cinéphile', desc: 'Comprendre 10 vidéos', pct: c => videosUnderstood(c.videos) / 10 },
  { id: 'w100', name: 'Cent mots', desc: 'Apprendre 100 mots nouveaux', pct: c => wordsLearned(c.cards) / 100 },
  { id: 'ear50', name: 'Tout ouïe', desc: '50 réponses justes à l’oral', pct: c => heard(c.attempts, c.practice ?? []) / 50 },
  { id: 'e600', name: 'Cap des 600', desc: 'Un examen blanc à 600 ou plus', pct: c => bestExam(c) / 600 },
  { id: 'e750', name: 'Cap des 750', desc: 'Un examen blanc à 750 ou plus', pct: c => bestExam(c) / 750 },
  { id: 'evo5', name: 'Métamorphose', desc: 'Atteindre la 5e évolution de Nilo', pct: c => evolutionOf(c.points ?? START) / 5 },
  { id: 'evo10', name: 'Mille points', desc: 'Atteindre la 10e évolution de Nilo', pct: c => evolutionOf(c.points ?? START) / 10 },
  ...[2, 3, 4, 5].map(k => ({ id: 'rank' + k, name: `Rang ${STAGES[k - 1].name}`, desc: 'Prouver sa maîtrise du TOEIC', pct: (c: Ctx) => { let p = 1; for (let s = 2; s <= k; s++) p = Math.min(p, stagePct(c, s - 1)); return p; } })),
];
const heard = (a: Attempt[], p: Practice[]) => a.filter(x => x.ok && x.part <= 4).length + p.filter(x => x.ok && x.type === 'listen').length;
/** « go » : où le défi se relève. « points » : points Nilo. */
export type Challenge = { id: string; label: string; have: number; goal: number; xp: number; go: 'part' | 'cards' | 'words' | 'bases' | 'video' | 'exam' | 'review' };
export function challenges(c: Ctx, weakPart: number): { day: Challenge[]; week: Challenge[] } {
  const now = c.now ?? Date.now(), dk = dayKey(now), ws = weekStart(now); const d = c.attempts.filter(a => dayKey(a.at) === dk), w = c.attempts.filter(a => a.at >= ws);
  const rev = (from: number) => Object.values(c.cards).filter(s => s.last >= from).length; const d0 = new Date(now).setHours(0, 0, 0, 0);
  const wrongBefore = (xs: Attempt[]) => { const bad = new Set<string>(); let n = 0; const ids = new Set(xs); c.attempts.forEach(a => { if (!a.ok) bad.add(a.q); else if (ids.has(a) && bad.has(a.q)) { n++; bad.delete(a.q); } }); return n; };
  const pr = c.practice ?? [], dp = pr.filter(a => dayKey(a.at) === dk), wp = pr.filter(a => a.at >= ws); const byTime = (a: Attempt[], b: Practice[]) => [...a, ...b].sort((x, y) => x.at - y.at);
  const best = (xs: { ok: boolean }[]) => { let b = 0, n = 0; xs.forEach(a => { n = a.ok ? n + 1 : 0; b = Math.max(b, n); }); return b; };
  // un mot compte une seule fois par jour, qu'il soit juste en leçon, en vidéo ou en fiche
  const words = (from: number) => new Set([...Object.values(c.cards).filter(s => /^[wy]-/.test(s.id) && s.last >= from && status(s) !== 'fragile').map(s => s.id),
    ...pr.filter(p => p.ok && p.at >= from).flatMap(p => { const r = p.e.match(/(\d+)$/)?.[1]; return NOTION[p.topic]?.words.length ? [NOTION[p.topic].words[Number(r)]?.id ?? p.e] : /^y-.+-[vf]\d+$/.test(p.e) ? [p.e.replace(/-[vf](\d+)$/, '-$1')] : []; })]).size;
  // choisi d'après la veille : un défi ne change jamais en cours de journée
  const toeic = c.attempts.some(a => a.at < d0);
  const days = new Set(c.sessions.filter(s => s.at >= ws).map(s => dayKey(s.at))).size, vids = Object.values(c.videos ?? {}).filter(v => v.best >= .6 && v.at >= ws).length;
  const alt = Math.floor(d0 / DAY) % 2;
  return { day: [
    toeic ? { id: `d1-${dk}`, label: `10 bonnes réponses en Part ${weakPart}`, have: d.filter(a => a.part === weakPart && a.ok).length, goal: 10, xp: 40, go: 'part' } : { id: `d1-${dk}`, label: '10 bonnes réponses dans les bases', have: dp.filter(a => a.ok).length, goal: 10, xp: 40, go: 'bases' },
    alt ? { id: `d2-${dk}`, label: 'Réviser 12 fiches', have: rev(d0), goal: 12, xp: 30, go: 'cards' } : { id: `d4-${dk}`, label: 'Vocabulaire : travailler 8 mots', have: words(d0), goal: 8, xp: 30, go: 'words' },
    { id: `d3-${dk}`, label: '8 bonnes réponses d’affilée', have: best(byTime(d, dp)), goal: 8, xp: 40, go: toeic ? 'part' : 'bases' }],
  week: [
    { id: `w1-${ws}`, label: '120 bonnes réponses', have: w.filter(a => a.ok).length + wp.filter(a => a.ok).length, goal: 120, xp: 150, go: 'part' },
    { id: `w5-${ws}`, label: 'Vous entraîner 5 jours', have: days, goal: 5, xp: 120, go: 'bases' },
    { id: `w6-${ws}`, label: 'Oreille : 30 réponses justes à l’oral', have: heard(w, wp), goal: 30, xp: 120, go: 'part' },
    { id: `w4-${ws}`, label: 'Comprendre 2 vidéos', have: vids, goal: 2, xp: 100, go: 'video' },
    { id: `w2-${ws}`, label: 'Corriger 12 anciennes erreurs', have: wrongBefore(w), goal: 12, xp: 120, go: 'review' },
    { id: `w3-${ws}`, label: 'Passer un examen blanc', have: c.exams.filter(e => e.at >= ws && e.kind === 'full').length, goal: 1, xp: 200, go: 'exam' }] };
}
