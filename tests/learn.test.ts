import test from 'node:test'; import assert from 'node:assert';
import type { Attempt, Practice, SessionLog } from '../src/types';
import { CATEGORIES, EXERCISES, NOTION, NOTIONS, NOTION_WORDS } from '../src/content/basics';
import { THEMES, VIDEOS, VIDEO_WORDS } from '../src/content/videos';
import { accessory, ACCESSORIES, evolution, EVOLUTIONS, owned, PALETTES, wearAt } from '../src/content/evolutions';
import { answerPoints, evolutionOf, examPoints, giftPoints, lessonPoints, pointsFor, sessionPoints, START, toNext, videoPoints } from '../src/engine/points';
import { adaptLevel, buildReview, errorGoals, lessonKey, levelsOf, nextNotion, nextSteps, openErrors, orderOk, pickLesson, poolOf, progressOf, rankVideos, writtenOk } from '../src/engine/learn';
import { BADGES, challenges, type Ctx } from '../src/engine/game'; import { estimate } from '../src/engine/score'; import { dayKey } from '../src/engine/coach';
import { fresh } from '../src/engine/srs'; import { upgrade } from '../src/engine/migrate'; import { merge } from '../src/services/merge';

const now = Date.now(), DAY = 864e5;
const pr = (e: string, ok: boolean, at = now): Practice => ({ e, topic: EXERCISES[e]?.topic ?? 'x', ok, at, kind: 'lesson', type: EXERCISES[e]?.type ?? 'mcq' });
const none = { practice: [] as Practice[], lessons: {} };
const ctx = (o: Partial<Ctx> = {}): Ctx => ({ attempts: [], sessions: [], exams: [], cards: {}, est: estimate([], null), skills: [], practice: [], lessons: {}, videos: {}, points: START, now, ...o });

/* ── Points et évolutions ── */
test('points : une erreur ne retire rien et une question déjà réussie ne rapporte plus', () => {
  assert.deepEqual(answerPoints({ ok: false, already: false, wasWrong: false, run: 4 }), { points: 0, run: 0 });
  assert.equal(answerPoints({ ok: true, already: true, wasWrong: false, run: 2 }).points, 0);
  assert.ok(answerPoints({ ok: true, already: false, wasWrong: true, run: 0 }).points > answerPoints({ ok: true, already: false, wasWrong: false, run: 0 }).points);
  assert.ok(answerPoints({ ok: true, already: false, wasWrong: false, run: 4 }).points > 1); });
test('points : aucun bonus n’est négatif, refaire un acquis ne rapporte rien', () => {
  for (const b of [undefined, 0, .5, .6, .8, 1]) for (const s of [0, .3, .6, .8, 1]) { assert.ok(lessonPoints(b, s) >= 0); assert.ok(videoPoints(b, s) >= 0); }
  assert.equal(lessonPoints(1, 1), 0); assert.equal(videoPoints(1, 1), 0); assert.ok(lessonPoints(.6, 1) > 0); assert.equal(lessonPoints(undefined, .5), 0);
  assert.equal(examPoints('full', 0, 200), 0); assert.ok(examPoints('full', 190, 200) > examPoints('full', 20, 200)); assert.equal(sessionPoints(3, 10), 0); assert.ok(giftPoints(100) <= 12); });
test('évolutions : départ à 500, un palier tous les 50 points, chacun différent', () => {
  assert.equal(evolutionOf(500), 0); assert.equal(evolutionOf(549), 0); assert.equal(evolutionOf(550), 1); assert.equal(evolutionOf(1500), 20); assert.equal(pointsFor(3), 650);
  assert.deepEqual([toNext(585).left, toNext(585).target], [15, 600]);
  const look = (i: number) => { const e = evolution(i); return JSON.stringify([e.shape, e.palette, e.scale, e.stars, wearAt(i)]); };
  for (let i = 1; i <= 40; i++) { assert.notEqual(look(i), look(i - 1), `évolution ${i} identique à la précédente`); assert.ok(PALETTES[evolution(i).palette]); assert.ok(evolution(i).name && evolution(i).news); } });
test('accessoires : tous gagnables, par une évolution ou par un succès existant', () => {
  for (const a of ACCESSORIES) assert.ok(a.badge ? BADGES.some(b => b.id === a.badge) : EVOLUTIONS.some(e => e.gift === a.id), a.id);
  EVOLUTIONS.forEach(e => e.gift && assert.ok(accessory(e.gift), e.gift)); assert.equal(owned(0, []).length, 0); assert.equal(owned(20, BADGES.map(b => b.id)).length, ACCESSORIES.length); });

/* ── Contenu ── */
test('bases : identifiants uniques, sept catégories, une correction pour chaque mauvaise réponse', () => {
  const ids = NOTIONS.flatMap(n => n.ex.map(e => e.id)); assert.equal(new Set(ids).size, ids.length); assert.equal(CATEGORIES.length, 7); CATEGORIES.forEach(c => assert.ok(NOTIONS.some(n => n.cat === c.id), c.id));
  for (const n of NOTIONS) { assert.ok(n.rule && n.goal && n.ex.length >= 5, n.id); levelsOf(n).forEach(l => assert.ok(poolOf(n, l).length >= 5, `${n.id} niveau ${l}`)); }
  for (const e of [...Object.values(EXERCISES), ...VIDEOS.flatMap(v => v.quiz)]) { assert.ok(e.why && e.ask, e.id);
    if (e.choices) { assert.equal(new Set(e.choices).size, e.choices.length, e.id); assert.ok(e.answer! >= 0 && e.answer! < e.choices.length, e.id); e.choices.forEach((_, i) => i !== e.answer && assert.ok(e.type === 'tf' || e.wrong?.[i], `${e.id} choix ${i}`)); }
    else { assert.ok(e.accept?.length, e.id); e.accept!.forEach(a => assert.ok(writtenOk(e, a), e.id)); } } });
test('vidéos : 10 à 20 questions, 24 thèmes couverts, niveaux et durées renseignés', () => {
  assert.equal(new Set(VIDEOS.map(v => v.id)).size, VIDEOS.length); assert.equal(THEMES.length, 24); THEMES.forEach(t => assert.ok(VIDEOS.filter(v => v.themes.includes(t.id)).length >= 1, t.id));
  for (const v of VIDEOS) { assert.match(v.id, /^[\w-]{11}$/); assert.ok(v.quiz.length >= 10 && v.quiz.length <= 20, v.title); assert.ok(v.secs > 0 && v.desc && v.channel && v.skills.length && v.words.length >= 5, v.title); v.quiz.forEach(e => e.clip && assert.ok(e.clip[0] < e.clip[1] && e.clip[0] < v.secs, e.id)); }
  const w = [...NOTION_WORDS, ...VIDEO_WORDS]; assert.equal(new Set(w.map(x => x.id)).size, w.length); w.forEach(x => assert.ok(x.ex.includes('___') && x.cloze, x.id)); });

/* ── Progression ── */
test('réponses écrites : majuscules, ponctuation et contractions tolérées, pas les fautes', () => {
  assert.ok(orderOk('we are ready', ['We are ready.'])); assert.ok(!orderOk('are we ready', ['We are ready.'])); const g = Object.values(EXERCISES).find(e => e.type === 'gap')!;
  assert.ok(writtenOk(g, ` ${g.accept![0].toUpperCase()} `)); assert.ok(!writtenOk(g, 'zzz')); });
const N = NOTIONS.find(n => levelsOf(n).length === 3)!;
test('leçon : le niveau suivant s’ouvre à 60 %, la maîtrise demande 80 % partout', () => {
  const at = (...b: number[]) => progressOf(N, { practice: [], lessons: Object.fromEntries(b.map((best, i) => [lessonKey(N.id, (i + 1) as 1), { best, at: now, n: 1 }])) } as any, 'A1');
  assert.equal(at().levels[1].open, false); assert.equal(at(.5).levels[1].open, false); assert.equal(at(.6).levels[1].open, true); assert.notEqual(at(1, 1, .7).state, 'maitrise'); assert.equal(at(.8, .8, .8).state, 'maitrise'); });
test('leçon : les exercices ratés reviennent en premier, jamais deux fois le même', () => {
  const pool = poolOf(N, 1), bad = pool[pool.length - 1]; const l = pickLesson(N, 1, pool.map(e => pr(e.id, e.id !== bad.id))); assert.ok(l.slice(0, 4).some(e => e.id === bad.id)); assert.equal(new Set(l.map(e => e.id)).size, l.length); });
test('révision : cible ce qui est dû ou fragile, vide pour un débutant', () => {
  assert.equal(buildReview({ ...none, topics: {} }).length, 0); const practice = N.ex.slice(0, 6).map(e => pr(e.id, false)); const r = buildReview({ practice, lessons: {}, topics: {} });
  assert.ok(r.length && r.every(e => e.topic === N.id)); assert.equal(openErrors(practice), 6); assert.deepEqual([adaptLevel(.3), adaptLevel(.7), adaptLevel(.95)], [1, 2, 3]); });
test('erreurs répétées : elles deviennent un objectif, qui disparaît une fois atteint', () => {
  const bad = N.ex.slice(0, 5).map((e, i) => pr(e.id, i > 3, now - 1e4 + i)); const g = errorGoals({ practice: bad, attempts: [] }, []); assert.equal(g[0]?.target, N.id);
  const good = N.ex.slice(0, 8).map((e, i) => pr(e.id, true, now + i)); assert.equal(errorGoals({ practice: [...bad, ...good], attempts: [] }, []).length, 0); });
test('prochaine étape : un débutant commence par se situer, les révisions dues passent avant le neuf', () => {
  const b = { examToday: false, diagDone: false, started: false, topicsDue: 0, cardsDue: 0, level: 'A1' as const, notion: true, videoToday: false };
  assert.equal(nextSteps(b)[0], 'diag'); assert.ok(nextSteps({ ...b, started: true }).includes('diag')); assert.equal(nextSteps({ ...b, diagDone: true, topicsDue: 2 })[0], 'review'); assert.equal(nextSteps({ ...b, diagDone: true })[0], 'notion'); assert.equal(nextSteps({ ...b, diagDone: true, level: 'B2' })[0], 'toeic'); assert.ok(nextNotion(none as any, 'A1')); });
test('vidéos : goûts et niveau d’abord, une vidéo comprise passe à la fin', () => {
  const o = { themes: ['cuisine' as const], level: 'A2' as const, done: {} }; const a = rankVideos(VIDEOS, { ...o, themes: [THEMES[1].id] }); assert.ok(a[0].themes.includes(THEMES[1].id));
  assert.equal(rankVideos(VIDEOS, { ...o, themes: [THEMES[1].id], done: { [a[0].id]: { best: 1, at: now, n: 1 } } as any }).at(-1)!.id, a[0].id); });

/* ── Défis ── */
test('défis du jour : ils ne changent pas en cours de journée', () => {
  const a = { q: 'p5-1-1', part: 5, ok: true, at: now } as Attempt; const ids = (c: Ctx) => challenges(c, 5).day.map(x => x.label);
  assert.deepEqual(ids(ctx()), ids(ctx({ attempts: [a] }))); assert.notDeepEqual(ids(ctx()), ids(ctx({ attempts: [{ ...a, at: now - 2 * DAY }] }))); });
test('défi vocabulaire : réalisable dès la première leçon, chaque mot compte une fois', () => {
  const n = NOTIONS.find(x => x.words.length >= 8)!; const ex = n.ex.filter(e => /a\d+$/.test(e.id)).slice(0, 8); const d = new Date(now).setHours(0, 0, 0, 0), t = Math.floor(d / DAY) % 2 ? now - DAY : now;
  const have = (p: Practice[]) => challenges(ctx({ practice: p, now: t }), 5).day.find(x => x.id.startsWith('d4'))!.have; const once = ex.map(e => pr(e.id, true, t)); assert.equal(have(once), 8); assert.equal(have([...once, ...once]), 8); assert.equal(have(ex.map(e => pr(e.id, false, t))), 0); });
test('succès : aucun n’est acquis au départ, chaque progression est un nombre fini', () => {
  for (const b of BADGES) { const p = b.pct(ctx()); assert.ok(Number.isFinite(p) && p < 1, `${b.id} = ${p}`); } assert.equal(new Set(BADGES.map(b => b.id)).size, BADGES.length); });

/* ── Données enregistrées ── */
test('migration 1 → 2 : rien n’est perdu, points calculés sur le travail réel', () => {
  const old = { name: 'A', xp: 300, stage: 2, skin: 'origine', badges: ['first'], claimed: [], cards: { r1: fresh('r1') }, sessions: [] as SessionLog[], exams: [], updatedAt: 5, attempts: Array.from({ length: 150 }, (_, i) => ({ q: 'q' + i, ok: true, at: i })) };
  const n = upgrade(old); for (const k of Object.keys(old)) assert.deepEqual((n as any)[k], (old as any)[k]); assert.equal(n.points, START + 160); assert.equal(n.evos.length, 3); assert.deepEqual(n.practice, []); assert.deepEqual(upgrade(n), n); assert.equal(upgrade({}).points, START); });
test('synchronisation : points, leçons et vidéos gardent le meilleur des deux appareils', () => {
  const b: any = { ...upgrade({ attempts: [], cards: {}, sessions: [], exams: [], badges: [], claimed: [], xp: 0, stage: 1, onboarded: true, updatedAt: 1 }) }; const k = lessonKey(N.id, 1);
  const A = { ...b, points: 640, practice: [pr(N.ex[0].id, true, 1)], lessons: { [k]: { best: .9, at: 1, n: 1 } } }, B = { ...b, updatedAt: 9, points: 580, practice: [pr(N.ex[1].id, true, 2)], lessons: { [k]: { best: .6, at: 2, n: 1 } }, videos: { v: { best: .7, at: 2, n: 1 } } };
  for (const m of [merge(A, B), merge(B, A)] as any[]) { assert.equal(m.points, 640); assert.equal(m.practice.length, 2); assert.equal(m.lessons[k].best, .9); assert.equal(m.videos.v.best, .7); } });
assert.ok(NOTION[N.id] && dayKey(now));
