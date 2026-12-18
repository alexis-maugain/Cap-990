import type { Best, CardState, Category, Cefr, Ex, Level, Notion, Practice, Skill, Video, Attempt, Theme } from '../types';
import { NOTION, NOTIONS, CEFRS, EXERCISES } from '../content/basics';
import { SKILL_LABEL } from '../content';
import { DAY, type Estimate, type SkillRate } from './score';
import type { Grade } from './srs';

export const LEVEL_NAME: Record<Level, string> = { 1: 'Découvrir', 2: 'S’entraîner', 3: 'Maîtriser' };
export const PER_LESSON = 8;
type Known = { lessons: Record<string, Best>; practice: Practice[] };

/* ── Correction des réponses écrites ── */
const CONTR: [RegExp, string][] = [[/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will']];
/** Majuscules, accents, ponctuation et contractions ne comptent pas comme des fautes. */
export const clean = (s: string) => { let x = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`´]/g, "'"); for (const [a, b] of CONTR) x = x.replace(a, b); return x.replace(/-/g, ' ').replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim(); };
const TIME = /(?:yesterday|today|tomorrow|now|at the moment|at noon|(?:last|next|every) (?:day|week|month|year|quarter|saturday|sunday|friday)|on (?:sunday|monday|friday)|in (?:the morning|\d{4}|may|june)|(?:an|two|three) (?:hour|days|years) ago|since (?:\d{4}|may|january)|for ten years)/;
/** Un complément de temps se place au début ou à la fin : les deux ordres sont justes. */
export function orderOk(input: string, accept: string[]) {
  const i = clean(input); return accept.some(a => { const t = clean(a); if (i === t) return true; if (/\?\s*$/.test(a)) return false;
    const end = t.match(new RegExp('^(.*) (' + TIME.source + ')$')), start = t.match(new RegExp('^(' + TIME.source + ') (.*)$'));
    return (!!end && i === `${end[2]} ${end[1]}`) || (!!start && i === `${start[2]} ${start[1]}`); });
}
export const writtenOk = (e: Ex, input: string) => e.type === 'order' ? orderOk(input, e.accept!) : e.accept!.some(a => clean(a) === clean(input));

/* ── Niveaux et maîtrise ── */
export const rank = (c: Cefr) => CEFRS.indexOf(c);
/** Niveau CECRL approché, d'après l'estimation TOEIC (repères publics : 225, 550, 785, 945 sur 990). */
export const cefrOf = (est: Estimate, known: number | null): Cefr => { if (!est.ready && known == null) return 'A1'; const t = est.ready ? est.total : known!; return t >= 945 ? 'C1' : t >= 785 ? 'B2' : t >= 550 ? 'B1' : t >= 225 ? 'A2' : 'A1'; };
/** Les textes et les dialogues forment une seule leçon ; les autres notions ont trois niveaux. */
export const levelsOf = (n: Notion): Level[] => n.ex.length < 12 ? [1] : [1, 2, 3];
export const poolOf = (n: Notion, l: Level) => levelsOf(n).length === 1 ? n.ex : n.ex.filter(e => e.lvl === l);
export const lessonKey = (id: string, l: Level) => `${id}:${l}`;
/** Réussite récente d'une notion : les réponses anciennes pèsent de moins en moins (demi-vie 21 jours). */
export function topicRate(practice: Practice[], topic: string, now = Date.now()) {
  const xs = practice.filter(p => p.topic === topic).slice(-20); let s = 0, w = 0; xs.forEach(x => { const k = Math.pow(.5, (now - x.at) / (21 * DAY)); w += k; if (x.ok) s += k; });
  return { n: xs.length, p: w ? s / w : null, last: xs.at(-1)?.at ?? 0, wrong: xs.filter(x => !x.ok).length };
}
export type NotionState = 'nouveau' | 'encours' | 'maitrise';
export type Progress = { levels: { lvl: Level; best?: number; open: boolean }[]; pct: number; state: NotionState; next: Level; p: number | null };
export function progressOf(n: Notion, d: Known, user: Cefr = 'A1', now = Date.now()): Progress {
  const free = rank(n.cefr) < rank(user), r = topicRate(d.practice, n.id, now); let prev = 1;
  const levels = levelsOf(n).map(lvl => { const best = d.lessons[lessonKey(n.id, lvl)]?.best; const open = lvl === 1 || free || prev >= .6; prev = best ?? 0; return { lvl, best, open }; });
  const pct = levels.reduce((t, l) => t + Math.min(1, (l.best ?? 0) / .8), 0) / levels.length;
  const solid = r.p == null || r.p >= .65;
  const state: NotionState = levels.every(l => (l.best ?? 0) >= .8) && solid ? 'maitrise' : levels.some(l => l.best != null) || r.n ? 'encours' : 'nouveau';
  return { levels, pct, state, next: levels.find(l => l.open && (l.best ?? 0) < .8)?.lvl ?? levels[levels.length - 1].lvl, p: r.p };
}
export const masteredNotions = (d: Known, user: Cefr = 'A1') => NOTIONS.filter(n => progressOf(n, d, user).state === 'maitrise');
export const categoryPct = (cat: Category, d: Known) => { const l = NOTIONS.filter(n => n.cat === cat); return l.reduce((t, n) => t + progressOf(n, d).pct, 0) / l.length; };

/* ── Choix des exercices ── */
function lastBy(practice: Practice[]) { const m = new Map<string, Practice>(); practice.forEach(p => m.set(p.e, p)); return m; }
/** D'abord les exercices jamais vus ou ratés, puis les plus anciens. Les types sont alternés. */
export function pickLesson(n: Notion, lvl: Level, practice: Practice[], count = PER_LESSON): Ex[] {
  const pool = poolOf(n, lvl), last = lastBy(practice); if (n.cat === 'lecture' || n.cat === 'ecoute') return pool;
  const score = (e: Ex) => { const l = last.get(e.id); return l ? (l.ok ? 2 + l.at / 1e13 : 0) : 1; };
  return mix(pool.map((e, i) => ({ e, s: score(e) + i * 1e-6 })).sort((a, b) => a.s - b.s).slice(0, count).map(x => x.e));
}
function mix(xs: Ex[]) { const by = new Map<string, Ex[]>(); xs.forEach(e => by.set(e.type, [...(by.get(e.type) ?? []), e])); const out: Ex[] = []; for (let i = 0; out.length < xs.length; i++) for (const l of by.values()) if (l[i]) out.push(l[i]); return out; }
export const gradeOf = (score: number): Grade => score >= .9 ? 3 : score >= .75 ? 2 : score >= .6 ? 1 : 0;
export const dueTopics = (topics: Record<string, CardState>, now = Date.now()) => Object.values(topics).filter(t => NOTION[t.id] && t.reps && t.due <= now).sort((a, b) => a.due - b.due).map(t => t.id);
/** Niveau d'exercice adapté : plus c'est réussi, plus c'est difficile. */
export const adaptLevel = (p: number | null): Level => p == null || p < .6 ? 1 : p < .8 ? 2 : 3;
/** Révision : notions à échéance, notions fragiles et exercices ratés. Avec « topic », révision ciblée sur une seule notion. */
export function buildReview(d: Known & { topics: Record<string, CardState> }, o: { topic?: string; n?: number; now?: number } = {}): Ex[] {
  const now = o.now ?? Date.now(), count = o.n ?? 10, last = lastBy(d.practice);
  const seen = [...new Set(d.practice.map(p => p.topic))].filter(t => NOTION[t]);
  const weak = seen.map(t => ({ t, r: topicRate(d.practice, t, now) })).filter(x => (x.r.p ?? 1) < .7).sort((a, b) => a.r.p! - b.r.p!).map(x => x.t);
  const list = o.topic ? [o.topic] : [...new Set([...dueTopics(d.topics, now), ...weak])].slice(0, 5); if (!list.length) return [];
  const per = Math.ceil(count / list.length), out: Ex[] = [];
  for (const t of list) {
    const n = NOTION[t], lvl = levelsOf(n).length === 1 ? null : adaptLevel(topicRate(d.practice, t, now).p);
    const s = (e: Ex) => { const l = last.get(e.id); return (l && !l.ok ? 0 : 1) + (lvl == null ? 0 : Math.abs(e.lvl - lvl)) + (l?.ok ? .5 + l.at / 1e13 : 0); };
    out.push(...[...n.ex].sort((a, b) => s(a) - s(b)).slice(0, per));
  }
  return out.slice(0, count);
}
/** Exercices ratés et jamais réussis depuis. */
export const openErrors = (practice: Practice[]) => [...lastBy(practice).values()].filter(p => !p.ok && EXERCISES[p.e]).length;

/* ── Objectifs tirés des erreurs récurrentes ── */
export type Goal = { id: string; title: string; why: string; have: number; goal: number; kind: 'notion' | 'toeic'; target: string };
const GOAL = 7, WINDOW = 8;
/** Une erreur qui revient devient un objectif : 7 réussites sur les 8 dernières réponses. Il disparaît une fois atteint. */
export function errorGoals(d: { practice: Practice[]; attempts: Attempt[] }, skills: SkillRate[]): Goal[] {
  const out: (Goal & { p: number })[] = []; const make = (xs: { ok: boolean }[]) => ({ have: xs.slice(-WINDOW).filter(x => x.ok).length, bad: xs.slice(-12).filter(x => !x.ok).length });
  const by = new Map<string, Practice[]>(); d.practice.forEach(p => { if (NOTION[p.topic]) by.set(p.topic, [...(by.get(p.topic) ?? []), p]); });
  by.forEach((xs, t) => { const { have, bad } = make(xs); if (bad >= 3 && have < GOAL) out.push({ id: 'g-' + t, title: `Consolider « ${NOTION[t].title} »`, why: `${bad} erreurs récentes sur cette notion.`, have, goal: GOAL, kind: 'notion', target: t, p: have / WINDOW }); });
  skills.forEach(s => { const { have, bad } = make(d.attempts.filter(a => a.skill === s.skill)); if (bad >= 3 && have < GOAL && s.p < .7) out.push({ id: 's-' + s.skill, title: `TOEIC : ${SKILL_LABEL[s.skill]}`, why: `${bad} erreurs récentes sur ce type de question.`, have, goal: GOAL, kind: 'toeic', target: s.skill, p: have / WINDOW }); });
  return out.sort((a, b) => a.p - b.p).slice(0, 4);
}
/** Les notions de base qui expliquent une faiblesse au TOEIC. */
export const notionsFor = (skill: Skill, d: Known) => NOTIONS.filter(n => n.skills.includes(skill) && progressOf(n, d).state !== 'maitrise').slice(0, 2);

/* ── Que faire maintenant ? ── */
/** Première notion non maîtrisée, en partant du niveau juste sous celui de l'élève. */
export function nextNotion(d: Known, user: Cefr): Notion | null {
  const open = NOTIONS.filter(n => progressOf(n, d, user).state !== 'maitrise'), from = Math.max(0, rank(user) - 1);
  const started = open.filter(n => progressOf(n, d, user).state === 'encours').sort((a, b) => topicRate(d.practice, b.id).last - topicRate(d.practice, a.id).last);
  const order = [...open.filter(n => rank(n.cefr) >= from), ...open]; if (started[0] && progressOf(started[0], d, user).pct > 0) return started[0];
  // alterner les catégories : celle où l'on a le moins avancé passe devant
  const lvl = order[0]?.cefr; return order.filter(n => n.cefr === lvl).sort((a, b) => categoryPct(a.cat, d) - categoryPct(b.cat, d))[0] ?? null;
}
/** Vidéos : centres d'intérêt, niveau proche, et celles pas encore comprises d'abord. */
export function rankVideos(vs: Video[], o: { themes: Theme[]; level: Cefr; done: Record<string, Best> }) {
  const s = (v: Video) => v.themes.filter(t => o.themes.includes(t)).length * 2 - Math.abs(rank(v.level) - rank(o.level)) * 1.5 - (rank(v.level) > rank(o.level) + 1 ? 1 : 0) - ((o.done[v.id]?.best ?? 0) >= .6 ? 20 : 0);
  return [...vs].sort((a, b) => s(b) - s(a));
}
export type StepKind = 'exam' | 'diag' | 'review' | 'cards' | 'notion' | 'toeic' | 'video';
/** Ordre de ce qu'il y a de plus utile maintenant. La première étape devient le grand bouton de l'accueil. */
export function nextSteps(o: { examToday: boolean; diagDone: boolean; started: boolean; topicsDue: number; cardsDue: number; level: Cefr; notion: boolean; videoToday: boolean }): StepKind[] {
  const s: StepKind[] = []; if (o.examToday) s.push('exam'); if (!o.diagDone && !o.started) s.push('diag');
  if (o.topicsDue) s.push('review'); if (o.cardsDue >= 5) s.push('cards');
  const basics = o.notion ? ['notion' as const] : []; s.push(...(rank(o.level) <= 1 ? [...basics, 'toeic' as const] : ['toeic' as const, ...basics]));
  if (!o.diagDone) s.push('diag'); if (o.cardsDue) s.push('cards'); if (!o.videoToday) s.push('video');
  return [...new Set(s)].filter(k => k !== 'toeic' || o.diagDone);
}
