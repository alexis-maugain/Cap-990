import React, { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Attempt, Cause, Part } from '../types';
import { PARTS } from '../types';
import { getQ, PART_INFO, SKILL_LABEL } from '../content';
import { estimate, skills } from '../engine/score';
import { CAUSE } from '../engine/endurance';
import { advice, buildSession } from '../engine/coach';
import { STAGES, stagePct } from '../engine/game';
import { ctxOf, useApp } from '../store';
import { Bar, Btn, C, Card, fmt, Row, Screen, T } from '../ui/kit';
import { Bubbles, MyNilo } from '../ui/Nilo';
import { NewsLines } from './Result';
import { toNext } from '../engine/points';
import { evolution } from '../content/evolutions';
import { Correction } from '../ui/quiz';
import type { Routes } from './nav';

const Stat = ({ n, l }: { n: string | number; l: string }) => <View style={{ flexGrow: 1, flexBasis: '28%' }}><T v="num">{n}</T><T v="small">{l}</T></View>;
const pc = (a: number, b: number) => b ? Math.round(a / b * 100) : 0;
export function Causes({ xs }: { xs: Attempt[] }) {
  const bad = xs.filter(a => !a.ok), n = (k: Cause) => bad.filter(a => a.cause === k).length; const ks = (Object.keys(CAUSE) as Cause[]).filter(n).sort((a, b) => n(b) - n(a)); if (!ks.length) return null;
  return <Card style={{ gap: 12 }}><T v="h2">D’où viennent vos erreurs</T>{ks.map(k => <View key={k} style={{ gap: 5 }}><Row style={{ justifyContent: 'space-between' }}><T v="smallb">{CAUSE[k].label}</T><T v="smallb">{n(k)}</T></Row><Bar p={n(k) / bad.length} h={8} c={C.navy} label={CAUSE[k].label} /></View>)}<T v="small">{CAUSE[ks[0]].advice}</T></Card>;
}
export function Mistakes({ xs }: { xs: Attempt[] }) {
  const [open, setOpen] = useState<string | null>(null), [n, setN] = useState(8); const bad = xs.filter(a => !a.ok); if (!bad.length) return null;
  return <View style={{ gap: 10 }}><T v="h2">Revoir mes {bad.length > 1 ? `${bad.length} erreurs` : 'erreurs'}</T>{bad.slice(0, n).map(a => { const x = getQ(a.q); if (!x) return null; const on = open === a.q; return <Card key={a.q} onPress={on ? undefined : () => setOpen(a.q)} label={`Voir la correction, Part ${a.part}`} style={{ gap: 10 }}><T v="small">Part {a.part} · {SKILL_LABEL[a.skill]}</T>{on ? <><Correction q={x.q} g={x.g} a={a} /><Btn kind="ghost" label="Refermer" onPress={() => setOpen(null)} /></> : <T v="smallb" numberOfLines={2}>{a.part === 1 ? x.q.choices[x.q.answer] : a.part === 6 ? `${x.g.title}, ${x.q.stem}` : x.q.stem}</T>}</Card>; })}{bad.length > n && <Btn kind="light" label="Afficher plus" onPress={() => setN(n + 20)} />}</View>;
}
export function Summary({ route, navigation }: NativeStackScreenProps<Routes, 'Summary'>) {
  const app = useApp(), { id, news, level } = route.params; const s = app.sessions.find(x => x.id === id); const xs = app.attempts.filter(a => a.session === id); if (!s) return null;
  const e = estimate(app.attempts, app.known), before = estimate(app.attempts.filter(a => a.session !== id), app.known); const good = s.n ? s.ok / s.n : 1; const c = ctxOf(app);
  const fast = xs.filter(a => a.ok && a.ms <= PART_INFO[a.part].target * 1000).length, ok = xs.filter(a => a.ok).length; const by = skills(app.attempts), was = skills(app.attempts.filter(a => a.session !== id)); const ks = [...new Set(xs.map(a => a.skill))];
  return <Screen wide pad={false} footer={<Btn label="Retour à l’accueil" onPress={() => (navigation as any).popTo('Tabs', { screen: 'Accueil' })} />}>
    <View style={{ backgroundColor: C.navy, paddingTop: 24, paddingBottom: 26, paddingHorizontal: 20, alignItems: 'center', borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden', gap: 6 }}>{(news.stage || good >= .8) && <Bubbles />}
      <MyNilo size={190} party={1} mood={good >= .6 ? 'joie' : 'calme'} />
      <T v="h1" c={C.white} center>{news.stage ? `Rang ${STAGES[news.stage - 1].name} atteint` : s.mode === 'diag' ? 'Première estimation' : good >= .85 ? 'Précision remarquable' : good >= .6 ? 'Séance solide' : 'Des erreurs utiles'}</T>
      <T c={C.sand} center>{news.stage ? STAGES[news.stage - 1].line : s.mode === 'diag' ? `Entre ${Math.max(10, e.total - e.margin)} et ${Math.min(990, e.total + e.margin)} sur 990. La fourchette se resserrera à chaque séance.` : good < .6 ? 'Chaque erreur est devenue une fiche. Elles reviendront au bon moment.' : `${s.title}, ${Math.round(s.minutes)} min`}</T></View>
    <View style={{ padding: 18, gap: 14 }}>
      {s.n > 0 && <Card style={{ gap: 14 }}><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}><Stat n={`${pc(s.ok, s.n)} %`} l="de réussite" /><Stat n={`${s.ok} / ${s.n}`} l="bonnes réponses" /><Stat n={`${Math.round(s.avgMs / 1000)} s`} l="par question" /><Stat n={fast} l="réussies dans le temps" /><Stat n={ok - fast} l="réussies lentement" /><Stat n={s.n - ok} l="à revoir" /></View></Card>}
      <Card style={{ gap: 10 }}><Row style={{ justifyContent: 'space-between' }}><T v="h2">+{news.points} points</T><T v="smallb" c={C.soft}>+{s.xp} XP{level[1] > level[0] ? `, niveau ${level[1]} !` : ''}</T></Row><Bar p={toNext(app.points).pct} label="Prochaine évolution" /><T v="small">{app.points} points. Encore {toNext(app.points).left} avant « {evolution(toNext(app.points).evolution + 1).name} ».</T>{app.stage < 5 && <T v="small">Rang {STAGES[app.stage].name} : {Math.round(stagePct(c, app.stage) * 100)} % du chemin.</T>}<NewsLines news={news} /></Card>
      {s.mode !== 'diag' && before.ready && <Card style={{ gap: 4 }}><T v="h3">Score estimé : {e.total} {e.total !== before.total ? `(${e.total > before.total ? '+' : ''}${e.total - before.total})` : ''}</T><T v="small">À {e.margin} points près. Estimation de l’app, pas un score officiel.</T></Card>}
      {s.early != null && s.late != null && s.minutes >= 10 && <Card style={{ gap: 8 }}><T v="h2">{s.late >= s.early - .05 ? 'Attention tenue jusqu’au bout' : 'Baisse en fin de séance'}</T><Row><Stat n={`${Math.round(s.early * 100)} %`} l="premier tiers" /><Stat n={`${Math.round(s.late * 100)} %`} l="dernier tiers" /></Row><T v="small">{s.late >= s.early - .1 ? `La durée de ${Math.round(s.minutes)} minutes compte pour votre endurance.` : 'Le coach garde cette durée encore un peu avant de l’allonger.'}</T></Card>}
      {ks.length > 0 && <Card style={{ gap: 12 }}><T v="h2">Compétences travaillées</T>{ks.map(k => { const n = by.find(x => x.skill === k)!, o = was.find(x => x.skill === k), d = o ? Math.round((n.p - o.p) * 100) : 0; return <View key={k} style={{ gap: 5 }}><Row style={{ justifyContent: 'space-between' }}><T v="smallb" style={{ flex: 1 }}>{SKILL_LABEL[k]}</T><T v="smallb" c={d < 0 ? C.bad : C.ok}>{d ? `${d > 0 ? '+' : ''}${d} pts` : ''}</T></Row><Bar p={n.p} h={8} c={n.state === 'maitrise' ? C.ok : C.navy} label={SKILL_LABEL[k]} /></View>; })}</Card>}
      <Causes xs={xs} /><Mistakes xs={xs} /></View></Screen>;
}
export function Report({ route, navigation }: NativeStackScreenProps<Routes, 'Report'>) {
  const app = useApp(); const i = app.exams.findIndex(x => x.id === route.params.id), x = app.exams[i]; if (!x) return null; const prev = app.exams.slice(0, i).filter(e => e.kind === x.kind).pop(); const xs = app.attempts.filter(a => a.session === x.id);
  const ad = advice(app.attempts, app.known), tips = [...new Set(xs.filter(a => !a.ok).map(a => getQ(a.q)?.q.mnemo).filter(Boolean))].slice(0, 5); const d = (a: number, b?: number) => b == null ? '' : a === b ? ', stable' : `, ${a > b ? '+' : ''}${a - b}`;
  const week = app.plan.slots.map(s => ({ s, b: buildSession(s.minutes, s.focus, app.attempts, app.known) }));
  return <Screen wide pad={false} footer={<Btn label="Retour à l’accueil" onPress={() => (navigation as any).popTo('Tabs', { screen: 'Accueil' })} />}>
    <View style={{ backgroundColor: C.navy, padding: 22, paddingTop: 26, gap: 4, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden' }}>{prev && x.total > prev.total && <Bubbles />}<Row style={{ alignItems: 'flex-end' }}><View style={{ flex: 1 }}><T c={C.sand}>Score estimé</T><T v="hero" style={{ fontSize: 76, lineHeight: 80 }}>{x.total}</T><T c={C.sand}>sur {x.kind === 'full' ? 990 : 495}{prev ? `${d(x.total, prev.total)} depuis le précédent` : ''}</T></View><MyNilo size={130} mood={!prev || x.total >= prev.total ? 'joie' : 'calme'} party={1} /></Row>
      {x.kind === 'full' && <Row style={{ marginTop: 12 }}>{([['Listening', x.L, prev?.L], ['Reading', x.R, prev?.R]] as const).map(([l, v, p]) => <View key={l} style={{ flex: 1, backgroundColor: C.mid, borderRadius: 18, padding: 14 }}><T c={C.white} v="smallb">{l}</T><T v="num" c={C.white}>{v}</T><T v="small" c={C.sand}>sur 495{d(v, p)}</T></View>)}</Row>}</View>
    <View style={{ padding: 18, gap: 14 }}><T v="small">Estimation calculée par l’app à partir d’une table de conversion approchée. Ce n’est pas un score officiel ETS.{x.repeated ? ' Vous aviez déjà vu une partie de ces questions : le score réel est probablement plus bas.' : ''}</T>
      <Card style={{ gap: 12 }}><T v="h2">Résultats par partie</T>{PARTS.filter(p => x.byPart[p]).map(p => { const b = x.byPart[p]!; return <View key={p} style={{ gap: 5 }}><Row style={{ justifyContent: 'space-between' }}><T v="smallb" style={{ flex: 1 }}>Part {p}, {PART_INFO[p].fr}</T><T v="smallb">{b.ok} / {b.n}</T></Row><Bar p={b.ok / b.n} h={8} c={C.navy} label={`Part ${p}`} />{p > 4 && <T v="small">{fmt(b.ms)} au total, {Math.round(b.ms / b.n / 1000)} s par question</T>}</View>; })}<T v="small">Durée : {x.minutes} min. Sans réponse : {x.blank}.</T></Card>
      <Causes xs={xs} />
      <Card style={{ gap: 12 }}><T v="h2">Programme de la semaine qui vient</T>{ad.map(a => <View key={a.part}><T v="h3">{a.title}</T><T v="small">{a.why}</T></View>)}{week.map(({ s, b }, k) => <T key={k} v="smallb">{s.time}, {s.minutes} min : {b.blocks.filter(q => q.kind === 'items').map(q => q.parts?.length === 1 ? `Part ${q.parts[0]}` : 'mélange').join(', ')}</T>)}</Card>
      {tips.length > 0 && <Card style={{ gap: 10, backgroundColor: C.sand }}><T v="h2">À graver cette semaine</T>{tips.map(t => <T key={t}>{t}</T>)}</Card>}<Mistakes xs={xs} /></View></Screen>;
}
