import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Level } from '../types';
import { CATEGORIES, NOTION } from '../content/basics';
import { buildReview, LEVEL_NAME, levelsOf, nextNotion, pickLesson, poolOf, progressOf } from '../engine/learn';
import { starsOf } from '../engine/points';
import { play } from '../services/audio';
import { levelOfUser, useApp } from '../store';
import { Bar, Btn, C, Card, Cols, F, Icon, LEVEL_COLOR, Row, Screen, Stars, T, Tag, tap, Top } from '../ui/kit';
import { MyNilo } from '../ui/Nilo';
import { Outcome, Runner } from '../ui/exercise';
import { begin, Gain, ResultView, Start, wrapUp } from './Result';
import type { Routes } from './nav';

export const Speak = ({ t, label }: { t: string; label?: string }) => <Pressable accessibilityRole="button" accessibilityLabel={label ?? `Écouter : ${t}`} onPress={() => { tap(); play([{ v: 'us-f', t }]); }} style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: C.sand, alignItems: 'center', justifyContent: 'center', opacity: pressed ? .6 : 1 })}><Icon n="play" s={16} /></Pressable>;
export const goHome = (nav: any) => nav.popTo('Tabs', { screen: 'Accueil' });
type List = ReturnType<typeof pickLesson>;

export default function LessonScreen({ route, navigation }: NativeStackScreenProps<Routes, 'Lesson'>) {
  const app = useApp(), n = NOTION[route.params.id], user = levelOfUser(app); const pr = progressOf(n, app, user); const cat = CATEGORIES.find(c => c.id === n.cat)!;
  const [run, setRun] = useState<{ lvl: Level; list: List; s: Start } | null>(null), [end, setEnd] = useState<{ res: Outcome[]; gain: Gain; lvl: Level; redo: string[] } | null>(null); const single = levelsOf(n).length === 1;
  const start = (lvl: Level) => { setEnd(null); setRun({ lvl, list: pickLesson(n, lvl, useApp.getState().practice), s: begin() }); };
  const done = (res: Outcome[]) => {
    const r = run!, st = useApp.getState(), ok = res.filter(x => x.ok).length; st.finishLesson(n.id, r.lvl, ok, res.length); let redo: string[] = [];
    // l'identifiant d'un exercice de vocabulaire se termine par le rang du mot : seuls les mots vus entrent dans les fiches
    if (n.words.length) { const rank = (x: Outcome) => Number(x.e.id.match(/(\d+)$/)?.[1]); const seen = new Set(res.map(rank)), bad = new Set(res.filter(x => !x.ok).map(rank)); redo = n.words.filter((_, i) => bad.has(i)).map(w => w.id); st.learnWords(n.words.filter((_, i) => seen.has(i)), redo); }
    setEnd({ res, redo, lvl: r.lvl, gain: wrapUp(r.s, { title: `${n.title}${single ? '' : `, ${LEVEL_NAME[r.lvl].toLowerCase()}`}`, mode: 'lesson', ref: n.id, n: res.length, ok }) }); setRun(null);
  };
  if (run) return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell }}><Runner key={run.s.at} title={n.title} list={run.list} kind="lesson" onDone={done} onLeave={() => setRun(null)} /></SafeAreaView>;
  if (end) {
    const ok = end.res.filter(r => r.ok).length / end.res.length, up = levelsOf(n).find(l => l === end.lvl + 1), other = nextNotion(useApp.getState(), user);
    const primary = ok >= .6 && up ? { label: `Niveau suivant : ${LEVEL_NAME[up].toLowerCase()}`, go: () => start(up) } : ok >= .6 && other && other.id !== n.id ? { label: 'Notion suivante', go: () => navigation.replace('Lesson', { id: other.id }) } : { label: 'Relire la règle', go: () => setEnd(null) };
    const seen = new Set(end.res.map(x => Number(x.e.id.match(/(\d+)$/)?.[1])));
    return <ResultView title={n.title} res={end.res} gain={end.gain} words={n.words.filter((_, i) => seen.has(i))} redo={end.redo} again={() => start(end.lvl)} primary={primary} onHome={() => goHome(navigation)} />;
  }
  const want = route.params.lvl && pr.levels.find(l => l.lvl === route.params.lvl)?.open ? route.params.lvl : pr.next;
  return <View style={{ flex: 1, backgroundColor: C.shell }}><Screen wide footer={<Btn big icon="play" label={single ? 'Commencer' : `Commencer : ${LEVEL_NAME[want].toLowerCase()}`} onPress={() => start(want)} />}><Top wide title={cat.name} onClose={() => navigation.goBack()} right={<Tag label={n.cefr} c={LEVEL_COLOR[n.cefr]} />} />
    <View style={{ gap: 4 }}><T v="h1" accessibilityRole="header">{n.title}</T><T c={C.soft}>{n.goal}</T></View>
    <Cols ratio={[1.3, 1]} left={<>
      <View style={{ backgroundColor: C.navy, borderRadius: 24, padding: 18, gap: 10 }}><Row><MyNilo size={76} mood="focus" /><T v="h3" c={C.white} style={{ flex: 1, lineHeight: 24 }}>{n.rule}</T></Row>{n.points.map(p => <Row key={p} gap={10} style={{ alignItems: 'flex-start' }}><Icon n="check" c="#FFB79C" s={18} /><T c={C.white} style={{ flex: 1 }}>{p}</T></Row>)}</View>
      {n.table && <Card style={{ padding: 8 }}>{n.table.map((r, i) => <Row key={i} gap={8} style={{ padding: 9, borderBottomWidth: i < n.table!.length - 1 ? 1 : 0, borderColor: C.sand, alignItems: 'flex-start' }}>{r.map((c, j) => <T key={j} v="small" c={C.navy} style={[{ flex: 1 }, i === 0 || j === 0 ? { fontFamily: F.b } : null]}>{c}</T>)}</Row>)}</Card>}
      {n.trap && <View style={{ backgroundColor: C.sand, borderRadius: 18, padding: 16, gap: 4 }}><T v="h3">Le piège</T><T>{n.trap}</T></View>}</>}
      right={<>
        {!!n.examples.length && <Card style={{ gap: 12 }}><T v="h3">Exemples</T>{n.examples.map(([en, fr]) => <Row key={en}><View style={{ flex: 1 }}><T v="bold">{en}</T><T v="small">{fr}</T></View><Speak t={en} /></Row>)}</Card>}
        <T v="h2">{single ? 'Votre résultat' : 'Trois niveaux'}</T>{pr.levels.map(l => <Card key={l.lvl} label={`${LEVEL_NAME[l.lvl]}${l.open ? '' : ', verrouillé'}`} onPress={l.open ? () => start(l.lvl) : undefined} style={{ paddingVertical: 14, opacity: l.open ? 1 : .6 }}><Row><View style={{ flex: 1, gap: 2 }}><T v="h3">{single ? `${n.ex.length} questions` : LEVEL_NAME[l.lvl]}</T><T v="small">{!l.open ? `Se débloque à 60 % au niveau « ${LEVEL_NAME[(l.lvl - 1) as Level]} »` : l.best == null ? single ? 'Pas encore essayé' : `${Math.min(8, poolOf(n, l.lvl).length)} questions${poolOf(n, l.lvl).length > 8 ? `, tirées parmi ${poolOf(n, l.lvl).length}` : ''}` : `Meilleur score : ${Math.round(l.best * 100)} %`}</T></View>{l.open ? <Stars n={starsOf(l.best)} /> : <Icon n="lock" c={C.mist} />}</Row></Card>)}
        <View style={{ gap: 5 }}><T v="small">{pr.state === 'maitrise' ? 'Notion maîtrisée' : `Maîtrise : ${Math.round(pr.pct * 100)} %`}</T><Bar p={pr.pct} c={pr.state === 'maitrise' ? C.ok : C.coral} h={8} label="Maîtrise de la notion" /></View></>} />
    {n.words.length > 0 && <><T v="h2">Les mots</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{n.words.map(w => <Card key={w.id} style={{ flexGrow: 1, flexBasis: 300, padding: 14 }}><Row><View style={{ flex: 1 }}><T v="h3">{w.en}</T><T>{w.fr}</T><T v="small">{w.ex.replace('___', w.cloze)}</T></View><Speak t={w.ex.replace('___', w.cloze)} label={`Écouter ${w.en}`} /></Row></Card>)}</View></>}
  </Screen></View>;
}
export function ReviewScreen({ route, navigation }: NativeStackScreenProps<Routes, 'Review'>) {
  const topic = route.params?.topic; const make = () => ({ list: buildReview(useApp.getState(), { topic, n: topic ? 8 : 10 }), s: begin() });
  const [run, setRun] = useState<{ list: List; s: Start } | null>(make), [end, setEnd] = useState<{ res: Outcome[]; gain: Gain } | null>(null); const title = topic ? `Révision : ${NOTION[topic].title}` : 'Révision du jour';
  const done = (res: Outcome[]) => {
    const by: Record<string, { ok: number; n: number }> = {}; res.forEach(r => { const b = (by[r.e.topic] ??= { ok: 0, n: 0 }); b.n++; if (r.ok) b.ok++; }); useApp.getState().finishReview(by);
    setEnd({ res, gain: wrapUp(run!.s, { title, mode: 'review', ref: topic, n: res.length, ok: res.filter(r => r.ok).length }) }); setRun(null);
  };
  if (run?.list.length) return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell }}><Runner key={run.s.at} title={title} list={run.list} kind="review" onDone={done} onLeave={() => navigation.goBack()} /></SafeAreaView>;
  if (end) return <ResultView title={title} res={end.res} gain={end.gain} again={() => { setEnd(null); setRun(make()); }} onHome={() => goHome(navigation)} />;
  return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell, justifyContent: 'center', padding: 24, gap: 14 }}><View style={{ alignItems: 'center' }}><MyNilo size={170} mood="joie" /></View><T v="h1" center>Rien à réviser</T><T center>Aucune notion n’est à échéance. Avancez dans le parcours, les révisions suivront.</T><View style={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}><Btn label="Retour" onPress={() => navigation.goBack()} /></View></SafeAreaView>;
}
