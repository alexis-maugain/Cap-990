import React, { useState } from 'react';
import { Image, Linking, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Cefr, Theme, Video } from '../types';
import { minutesOf, themeName, THEMES, thumb, VIDEO, VIDEOS, watchUrl } from '../content/videos';
import { CEFRS } from '../content/basics';
import { rankVideos } from '../engine/learn';
import { starsOf } from '../engine/points';
import { levelOfUser, useApp } from '../store';
import { stop } from '../services/audio';
import { Btn, C, Card, Chip, Cols, Grid, Icon, LEVEL_COLOR, Row, Screen, Stars, T, Tag, Top, useWide } from '../ui/kit';
import { MyNilo } from '../ui/Nilo';
import { Outcome, Runner } from '../ui/exercise';
import { VideoPlayer } from '../ui/Video';
import { useNav } from './Home';
import { goHome, Speak } from './Lesson';
import { begin, Gain, ResultView, Start, wrapUp } from './Result';
import type { Routes } from './nav';

const DUR = [{ id: 's', name: 'Moins de 5 min', f: (s: number) => s < 300 }, { id: 'm', name: '5 à 10 min', f: (s: number) => s >= 300 && s <= 600 }, { id: 'l', name: 'Plus de 10 min', f: (s: number) => s > 600 }];
export const ThemePicker = () => { const { themes, set } = useApp(); return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{THEMES.map(t => <Chip key={t.id} label={t.name} on={themes.includes(t.id)} onPress={() => set({ themes: themes.includes(t.id) ? themes.filter(x => x !== t.id) : [...themes, t.id] })} />)}</View>; };
function Thumb({ v }: { v: Video }) {
  const [bad, setBad] = useState(false);
  return <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: C.navy, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>{!bad && <Image source={{ uri: thumb(v) }} onError={() => setBad(true)} accessibilityIgnoresInvertColors alt="" resizeMode="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} />}
    <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}><Icon n="play" c={C.deep} s={24} /></View><View style={{ position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(14,26,60,.88)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}><T v="smallb" c={C.white}>{minutesOf(v)}</T></View></View>;
}
export function VideoCard({ v }: { v: Video }) {
  const nav = useNav(), b = useApp(s => s.videos[v.id]);
  return <Card label={`${v.title}, ${v.channel}, niveau ${v.level}, ${minutesOf(v)}`} onPress={() => nav.navigate('Watch', { id: v.id })} style={{ padding: 0, overflow: 'hidden', flex: 1 }}><Thumb v={v} /><View style={{ padding: 14, gap: 6 }}>
    <Row style={{ justifyContent: 'space-between' }} gap={8}><Row gap={8} style={{ flex: 1 }}><Tag label={v.level} c={LEVEL_COLOR[v.level]} /><T v="small" numberOfLines={1} style={{ flex: 1 }}>{v.channel}</T></Row>{b && <Stars n={starsOf(b.best)} s={16} />}</Row><T v="h3" numberOfLines={2}>{v.title}</T><T v="small" c={C.navy}>{v.desc}</T><T v="small">{v.themes.map(themeName).join(', ')}</T></View></Card>;
}
const Filter = ({ label, children }: { label: string; children: React.ReactNode }) => <View style={{ gap: 6 }}><T v="smallb" c={C.soft}>{label}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View></View>;
export function Chill() {
  const app = useApp(), nav = useNav(), lvl = levelOfUser(app); const [th, setTh] = useState<Theme | null>(null), [lv, setLv] = useState<Cefr | null>(null), [du, setDu] = useState<string | null>(null), [pick, setPick] = useState(false), [more, setMore] = useState(false);
  const sorted = rankVideos(VIDEOS, { themes: app.themes, level: lvl, done: app.videos }); const filtered = sorted.filter(v => (!th || v.themes.includes(th)) && (!lv || v.level === lv) && (!du || DUR.find(d => d.id === du)!.f(v.secs)));
  const any = th || lv || du, top = sorted[0], seen = VIDEOS.filter(v => (app.videos[v.id]?.best ?? 0) >= .6).length; const toggle = <V,>(a: V | null, b: V) => a === b ? null : b; const themes = more ? THEMES : THEMES.filter((t, i) => app.themes.length ? app.themes.includes(t.id) || t.id === th : i < 6 || t.id === th);
  return <Screen wide title="Pause anglaise" sub="Une vidéo qui vous plaît, puis un quiz de 12 questions.">
    <Cols ratio={[1.5, 1]} left={<Card onPress={() => nav.navigate('Watch', { id: top.id })} label={`Vidéo conseillée : ${top.title}`} style={{ padding: 0, overflow: 'hidden', backgroundColor: C.navy }}><Thumb v={top} /><View style={{ padding: 18, gap: 6 }}><Row gap={8}><Tag label={top.level} c={LEVEL_COLOR[top.level]} /><T v="smallb" c={C.sand}>Conseillée pour vous</T></Row><T v="h2" c={C.white}>{top.title}</T><T c={C.sand}>{top.desc}</T></View></Card>}
      right={<><Card><Row><MyNilo size={92} mood="joie" /><View style={{ flex: 1 }}><T v="h2">{seen} vidéo{seen > 1 ? 's' : ''} comprise{seen > 1 ? 's' : ''}</T><T v="small">Il faut 60 % au quiz. Suggestions calées sur votre niveau, {lvl}.</T></View></Row></Card>
        <Card style={{ gap: 10 }}><T v="h3">Vos centres d’intérêt</T>{pick ? <><ThemePicker /><Btn kind="light" label="C’est bon" onPress={() => setPick(false)} /></> : <><T>{app.themes.length ? app.themes.map(themeName).join(', ') : 'Choisissez-les pour recevoir des vidéos qui vous ressemblent.'}</T><Btn kind="light" label={app.themes.length ? 'Modifier' : 'Choisir mes thèmes'} onPress={() => setPick(true)} /></>}</Card></>} />
    <T v="h2" style={{ marginTop: 6 }}>Toutes les vidéos</T>
    <Filter label="Durée">{DUR.map(d => <Chip key={d.id} label={d.name} on={du === d.id} onPress={() => setDu(toggle(du, d.id))} />)}</Filter><Filter label="Niveau">{CEFRS.map(l => <Chip key={l} label={l} on={lv === l} onPress={() => setLv(toggle(lv, l))} />)}</Filter><Filter label="Thème">{themes.map(t => <Chip key={t.id} label={t.name} on={th === t.id} onPress={() => setTh(toggle(th, t.id))} />)}<Btn kind="ghost" compact label={more ? 'Moins de thèmes' : `Les ${THEMES.length} thèmes`} onPress={() => setMore(!more)} /></Filter>
    <Row style={{ justifyContent: 'space-between' }}><T v="smallb">{filtered.length} vidéo{filtered.length > 1 ? 's' : ''}</T>{any && <Btn kind="ghost" compact label="Effacer les filtres" onPress={() => { setTh(null); setLv(null); setDu(null); }} />}</Row>
    {filtered.length ? <Grid min={290}>{filtered.map(v => <VideoCard key={v.id} v={v} />)}</Grid> : <Card><T>Aucune vidéo ne réunit ces critères. Retirez un filtre.</T></Card>}
    <T v="small">Les vidéos sont lues dans le lecteur YouTube officiel de leur chaîne. Rien n’est copié ni hébergé ici. Il faut une connexion.</T></Screen>;
}

export function Watch({ route, navigation }: NativeStackScreenProps<Routes, 'Watch'>) {
  const v = VIDEO[route.params.id], app = useApp(), wide = useWide(); const best = app.videos[v.id];
  const [run, setRun] = useState<Start | null>(null), [end, setEnd] = useState<{ res: Outcome[]; gain: Gain; redo: string[] } | null>(null), [clip, setClip] = useState<[number, number] | null>(null);
  const start = () => { stop(); setEnd(null); setClip(null); setRun(begin()); };
  const done = (res: Outcome[]) => {
    const st = useApp.getState(), ok = res.filter(r => r.ok).length; st.finishVideo(v.id, ok, res.length);
    const redo = v.words.filter(w => res.some(r => !r.ok && (r.e.text === w.en || r.e.text === w.ex))).map(w => w.id); st.learnWords(v.words, redo);
    setEnd({ res, redo, gain: wrapUp(run!, { title: v.title, mode: 'video', ref: v.id, n: res.length, ok }) }); setRun(null);
  };
  if (run) return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell }}><Runner key={run.at} title={v.title} list={v.quiz} kind="video" again={false} onDone={done} onLeave={() => setRun(null)} onClip={setClip} />
    {clip && <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(14,26,60,.86)', justifyContent: 'center', padding: 18 }}><View style={{ width: '100%', maxWidth: 720, alignSelf: 'center', gap: 14 }}><VideoPlayer id={v.id} title={v.title} clip={clip} /><Btn label="Revenir au quiz" onPress={() => setClip(null)} /></View></View>}</SafeAreaView>;
  if (end) return <ResultView video title={v.title} res={end.res} gain={end.gain} words={v.words} redo={end.redo} again={start} primary={{ label: 'Autre vidéo', go: () => (navigation as any).popTo('Tabs', { screen: 'Pause' }) }} onHome={() => goHome(navigation)} />;
  return <View style={{ flex: 1, backgroundColor: C.shell }}><Screen wide footer={<Btn big label={best ? 'Refaire le quiz' : 'J’ai regardé : passer au quiz'} onPress={start} />}><Top wide title={v.channel} onClose={() => navigation.goBack()} right={<Tag label={v.level} c={LEVEL_COLOR[v.level]} />} />
    <Cols ratio={[1.7, 1]} left={<><VideoPlayer id={v.id} title={v.title} onEnd={start} /><View style={{ gap: 4 }}><T v={wide ? 'h1' : 'h2'}>{v.title}</T><T v="small">{v.channel}, {minutesOf(v)}, {v.themes.map(themeName).join(', ')}</T><T>{v.desc}</T></View>
      <T v="small">Le quiz démarre tout seul à la fin de la vidéo. Sous-titres : touche CC du lecteur.</T><Btn kind="light" icon="out" label="Ouvrir sur YouTube" onPress={() => { Linking.openURL(watchUrl(v)).catch(() => {}); }} /></>}
      right={<>{best && <Card><Row style={{ justifyContent: 'space-between' }}><T v="h3">Meilleur score : {Math.round(best.best * 100)} %</T><Stars n={starsOf(best.best)} /></Row></Card>}
        <Card style={{ gap: 8 }}><T v="h3">Ce que vous travaillez</T>{v.skills.map(s => <Row key={s} gap={8} style={{ alignItems: 'flex-start' }}><Icon n="ear" s={18} c={C.coralDeep} /><T style={{ flex: 1 }}>{s}</T></Row>)}</Card>
        <Card style={{ gap: 10 }}><T v="h3">Les mots à guetter</T>{v.words.map(w => <Row key={w.id}><View style={{ flex: 1 }}><T v="bold">{w.en}</T><T v="small">{w.fr}</T></View><Speak t={w.en} /></Row>)}</Card></>} />
  </Screen></View>;
}
