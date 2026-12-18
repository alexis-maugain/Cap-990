import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Attempt, Best, Card, CardState, Cause, Ex, ExamResult, Level, Plan, Practice, SessionLog, Theme, Word } from './types';
import { CARDS } from './content/cards';
import { getQ } from './content';
import { estimate, skills } from './engine/score';
import { fresh, Grade, Mode, review } from './engine/srs';
import { diagnose } from './engine/endurance';
import { BADGES, challenges, Ctx, stageOf, streak, xpFor } from './engine/game';
import { dayKey, ranked } from './engine/coach';
import { answerPoints, evolutionOf, examPoints, giftPoints, lessonPoints, POINTS, sessionPoints, START, starsOf, videoPoints } from './engine/points';
import { cefrOf, gradeOf, lessonKey } from './engine/learn';
import { upgrade } from './engine/migrate';
import { accessory, evolution, type Wear } from './content/evolutions';
import { NOTION_WORDS } from './content/basics';
import { VIDEO_WORDS } from './content/videos';

export type Draft = { kind: 'full' | 'listening' | 'reading'; phase: 'L' | 'R'; gi: number; answers: Record<string, number | null>; times: Record<string, number>; readingLeft: number; started: number; flags: string[] };
export type Data = {
  name: string; onboarded: boolean; known: number | null; plan: Plan;
  attempts: Attempt[]; cards: Record<string, CardState>; sessions: SessionLog[]; exams: ExamResult[];
  xp: number; stage: number; skin: string; badges: string[]; claimed: string[];
  notif: { session: boolean; cards: boolean; exam: boolean; progress: boolean }; rate: number; draft: Draft | null; updatedAt: number;
  /** Points Nilo : ne baissent jamais. run : bonnes réponses d'affilée, toutes activités confondues. */
  points: number; run: number; evos: { i: number; at: number }[]; evoShown: number; wear: Wear; gift: string;
  practice: Practice[]; topics: Record<string, CardState>; lessons: Record<string, Best>; videos: Record<string, Best>; themes: Theme[];
};
export type Earned = { points: number; stars: number; best: boolean };
type News = { badges: string[]; stage: number | null; level: boolean; challenges: string[]; points: number };
type Actions = {
  set: (p: Partial<Data>) => void; answer: (a: Omit<Attempt, 'cause'>, session: Attempt[]) => Attempt; setCause: (q: string, at: number, c: Cause) => void;
  grade: (id: string, g: Grade, m: Mode) => void; log: (s: SessionLog) => void; addExam: (e: ExamResult, a: Attempt[]) => void; settle: () => News; reset: () => void; replace: (d: Data) => void;
  /** Une réponse dans une leçon, une révision ou un quiz vidéo. Renvoie les points gagnés. */
  practise: (e: Ex, ok: boolean, kind: Practice['kind']) => number;
  finishLesson: (topic: string, lvl: Level, ok: number, n: number) => Earned; finishReview: (byTopic: Record<string, { ok: number; n: number }>) => void; finishVideo: (id: string, ok: number, n: number) => Earned;
  /** Met des mots dans les fiches à revoir. */
  learnWords: (ws: Word[], soon?: string[]) => number; claimGift: () => number;
};
const inDays = (n: number) => dayKey(Date.now() + n * 864e5);
export const initial = (): Data => ({
  name: '', onboarded: false, known: null,
  plan: { examDate: inDays(60), days: [1, 2, 3, 4, 5], slots: [{ time: '08:00', minutes: 60, focus: 'listening' }, { time: '18:00', minutes: 60, focus: 'reading' }], examDay: 6, dailyGoal: 60, weeklyGoal: 5 },
  attempts: [], cards: {}, sessions: [], exams: [], xp: 0, stage: 1, skin: 'origine', badges: [], claimed: [],
  notif: { session: true, cards: true, exam: true, progress: true }, rate: 1, draft: null, updatedAt: 0,
  points: START, run: 0, evos: [], evoShown: 0, wear: {}, gift: '', practice: [], topics: {}, lessons: {}, videos: {}, themes: [],
});
export const ctxOf = (d: Data): Ctx => ({ attempts: d.attempts, sessions: d.sessions, exams: d.exams, cards: d.cards, est: estimate(d.attempts, d.known), skills: skills(d.attempts), practice: d.practice, lessons: d.lessons, videos: d.videos, points: d.points });
/** Seule porte d'entrée des points : ajoute, note les évolutions franchies et met le nouvel accessoire. */
function earn(d: Data, n: number): Pick<Data, 'points' | 'evos' | 'wear'> {
  const points = d.points + Math.max(0, n), from = evolutionOf(d.points), to = evolutionOf(points); const evos = [...d.evos], wear = { ...d.wear };
  for (let i = from + 1; i <= to; i++) { if (!evos.some(e => e.i === i)) evos.push({ i, at: Date.now() }); const a = accessory(evolution(i).gift); if (a) wear[a.slot] = a.id; }
  return { points, evos, wear };
}
const today = (t: number) => dayKey(t) === dayKey(Date.now());
export const activeToday = (d: Data) => d.sessions.some(s => today(s.at));
/** Occupé : un exercice est en cours, l'écran d'évolution attend. Non enregistré. */
export const useBusy = create<{ busy: number; hold: () => () => void }>()(set => ({ busy: 0, hold: () => { set(b => ({ busy: b.busy + 1 })); return () => set(b => ({ busy: b.busy - 1 })); } }));
const bestOf = (p: Best | undefined, score: number): Best => ({ best: Math.max(p?.best ?? 0, score), at: score >= .6 || !p ? Date.now() : p.at, n: (p?.n ?? 0) + 1 });

export const useApp = create<Data & Actions>()(persist((set, get) => ({
  ...initial(),
  set: p => set({ ...p, updatedAt: Date.now() }),
  answer: (a, session) => {
    const d = get(); const sk = skills(d.attempts).find(s => s.skill === a.skill);
    const was = [...d.attempts].reverse().find(x => x.q === a.q);
    const full: Attempt = a.ok ? a : { ...a, cause: diagnose(a, { skillRate: sk?.p, skillN: sk?.n, session }) };
    const cards = { ...d.cards }; if (!a.ok && a.mode !== 'diag') { const id = 'x-' + a.q; cards[id] = { ...(cards[id] ?? fresh(id)), reps: Math.max(1, cards[id]?.reps ?? 1), due: Date.now() + 6e5, stability: .3, last: cards[id]?.last ?? 0 }; }
    const pt = answerPoints({ ok: a.ok, already: d.attempts.some(x => x.q === a.q && x.ok && today(x.at)), wasWrong: !!was && !was.ok, run: d.run });
    set({ attempts: [...d.attempts, full], cards, xp: d.xp + xpFor(full, !!was && !was.ok), ...earn(d, pt.points), run: pt.run, updatedAt: Date.now() }); return full;
  },
  setCause: (q, at, cause) => set(d => ({ attempts: d.attempts.map(a => a.q === q && a.at === at ? { ...a, cause } : a), updatedAt: Date.now() })),
  grade: (id, g, m) => set(d => ({ cards: { ...d.cards, [id]: review(d.cards[id] ?? fresh(id), g, m) }, xp: d.xp + (g === 0 ? 1 : m === 'recall' ? 6 : 3), ...earn(d, g >= 2 && m === 'recall' && !today(d.cards[id]?.last ?? 0) ? POINTS.recall : 0), updatedAt: Date.now() })),
  log: s => set(d => ({ sessions: [...d.sessions, s], ...earn(d, ['train', 'endurance', 'diag'].includes(s.mode) ? sessionPoints(s.ok, s.n) : 0), updatedAt: Date.now() })),
  practise: (e, ok, kind) => {
    const d = get(), past = d.practice.filter(p => p.e === e.id), was = past.at(-1);
    const pt = answerPoints({ ok, already: past.some(p => p.ok && today(p.at)), wasWrong: !!was && !was.ok, run: d.run });
    // au-delà de 4000 réponses, seules les plus récentes servent encore aux calculs
    set({ practice: [...d.practice, { e: e.id, topic: e.topic, ok, at: Date.now(), kind, type: e.type }].slice(-4000), xp: d.xp + (ok ? 6 + e.lvl * 2 : 2), ...earn(d, pt.points), run: pt.run, updatedAt: Date.now() }); return pt.points;
  },
  finishLesson: (topic, lvl, ok, n) => {
    const d = get(), k = lessonKey(topic, lvl), before = d.lessons[k]?.best, score = n ? ok / n : 0, pts = lessonPoints(before, score);
    set({ lessons: { ...d.lessons, [k]: bestOf(d.lessons[k], score) }, topics: { ...d.topics, [topic]: review(d.topics[topic] ?? fresh(topic), gradeOf(score), 'recall') }, ...earn(d, pts), updatedAt: Date.now() });
    return { points: pts, stars: starsOf(score), best: score > (before ?? 0) };
  },
  finishReview: by => set(d => { const topics = { ...d.topics }; Object.entries(by).forEach(([t, r]) => { if (r.n) topics[t] = review(topics[t] ?? fresh(t), gradeOf(r.ok / r.n), 'recall'); }); return { topics, updatedAt: Date.now() }; }),
  finishVideo: (id, ok, n) => {
    const d = get(), before = d.videos[id]?.best, score = n ? ok / n : 0, pts = videoPoints(before, score);
    set({ videos: { ...d.videos, [id]: bestOf(d.videos[id], score) }, ...earn(d, pts), updatedAt: Date.now() }); return { points: pts, stars: starsOf(score), best: score > (before ?? 0) };
  },
  learnWords: (ws, soon = []) => {
    const d = get(), cards = { ...d.cards }; let n = 0;
    ws.forEach(w => { const again = soon.includes(w.id); if (cards[w.id] && !again) return; if (!cards[w.id]) n++; const c = cards[w.id] ?? fresh(w.id); cards[w.id] = { ...c, reps: Math.max(1, c.reps), stability: again ? .3 : Math.max(.3, c.stability), due: Date.now() + (again ? 6e5 : 864e5) }; });
    set({ cards, updatedAt: Date.now() }); return n;
  },
  claimGift: () => { const d = get(), k = dayKey(Date.now()); if (d.gift === k || !activeToday(d)) return 0; const n = giftPoints(streak(d.sessions)); set({ gift: k, ...earn(d, n), updatedAt: Date.now() }); return n; },
  addExam: (e, a) => set(d => ({ cards: { ...d.cards, ...Object.fromEntries(a.filter(x => !x.ok).map(x => { const id = 'x-' + x.q; return [id, { ...(d.cards[id] ?? fresh(id)), reps: Math.max(1, d.cards[id]?.reps ?? 1), due: Date.now() + 36e5, stability: .3 }]; })) }, exams: [...d.exams, e], attempts: [...d.attempts, ...a], draft: null, xp: d.xp + (e.kind === 'full' ? 250 : 100), ...earn(d, examPoints(e.kind, a.filter(x => x.ok).length, a.length)), updatedAt: Date.now() })),
  /** Attribue badges, défis et évolutions mérités depuis le dernier appel. */
  settle: () => {
    const d = get(), c = ctxOf(d); const stage = stageOf(c, d.stage);
    const badges = BADGES.filter(b => !d.badges.includes(b.id) && b.pct(c) >= 1).map(b => b.id);
    const ch = challenges(c, weakPart(d)); const done = [...ch.day, ...ch.week].filter(x => x.have >= x.goal && !d.claimed.includes(x.id));
    const pts = badges.length * POINTS.badge + done.reduce((t, x) => t + (ch.day.includes(x) ? POINTS.day : POINTS.week), 0);
    set({ stage, ...earn(d, pts), badges: [...d.badges, ...badges], claimed: [...d.claimed, ...done.map(x => x.id)].slice(-120), xp: d.xp + done.reduce((t, x) => t + x.xp, 0) + badges.length * 50 });
    return { badges, stage: stage > d.stage ? stage : null, level: false, challenges: done.map(x => x.label), points: pts };
  },
  reset: () => set({ ...initial() }), replace: n => set({ ...n }),
}), {
  name: 'cap990', version: 2, migrate: (old: any) => upgrade(old), storage: createJSONStorage(() => AsyncStorage),
  partialize: s => Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== 'function')) as any,
}));

/** Partie du défi du jour : stable sur la journée, recalculée avec les données de la veille. */
export function weakPart(d: Data) { const t0 = new Date().setHours(0, 0, 0, 0); return ranked(estimate(d.attempts.filter(a => a.at < t0), d.known))[0].p; }
/** Toutes les fiches : contenu de l'app + une fiche par erreur personnelle. */
export function allCards(cards: Record<string, CardState>): Card[] {
  const mine = Object.keys(cards).filter(k => k.startsWith('x-')).map(k => { const x = getQ(k.slice(2)); if (!x) return null; const { q, g } = x;
    const front = q.part === 1 ? `Photo : ${q.choices[q.answer]} Pourquoi cette forme ?` : q.part === 6 ? `Texte à compléter ${q.stem} : ${q.choices.join(' / ')}` : q.stem;
    return { id: k, kind: 'erreur' as const, front, back: `${q.choices[q.answer]}\n\n${q.why}`, mnemo: q.mnemo ?? q.tip, ex: g.part === 5 ? q.choices.join('  ·  ') : undefined }; }).filter(Boolean) as Card[];
  // les mots des leçons et des vidéos entrent dans les révisions une fois rencontrés
  const words = [...NOTION_WORDS, ...VIDEO_WORDS].filter(w => cards[w.id]).map(w => ({ id: w.id, kind: w.id[0] === 'y' ? 'video' as const : 'mot' as const, front: w.en, back: w.fr, ex: w.ex, cloze: w.cloze }));
  return [...mine, ...words, ...CARDS];
}
/** Niveau CECRL approché de l'élève. */
export const levelOfUser = (d: Pick<Data, 'attempts' | 'known'>) => cefrOf(estimate(d.attempts, d.known), d.known);
