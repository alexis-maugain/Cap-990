import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { SessionLog, Skill } from '../types';
import { buildSession, dayKey, dayPlan, daysLeft, diagSession, nextSlot, skillSession, weekStart } from '../engine/coach';
import { Challenge, challenges, levelOf, streak } from '../engine/game';
import { dueTopics, errorGoals, Goal, LEVEL_NAME, masteredNotions, nextNotion, nextSteps, progressOf, rankVideos, StepKind } from '../engine/learn';
import { giftPoints, toNext } from '../engine/points';
import { evolution } from '../content/evolutions';
import { NOTIONS } from '../content/basics';
import { minutesOf, VIDEOS } from '../content/videos';
import { activeToday, allCards, ctxOf, levelOfUser, useApp, weakPart } from '../store';
import { Bar, Btn, C, Card, Cols, Icon, IconBtn, IconName, Row, T, tap, useWide } from '../ui/kit';
import { MyNilo } from '../ui/Nilo';
import type { Routes } from './nav';

export const useNav = () => useNavigation<NativeStackNavigationProp<Routes>>();
const pl = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`;
const ICON: Record<SessionLog['mode'], IconName> = { diag: 'target', train: 'train', endurance: 'flame', exam: 'exam', lesson: 'book', review: 'back', cards: 'memo', video: 'tv' };
const ago = (t: number) => { const d = Math.round((new Date(dayKey(Date.now()) + 'T12:00').getTime() - new Date(dayKey(t) + 'T12:00').getTime()) / 864e5); return d <= 0 ? 'Aujourd’hui' : d === 1 ? 'Hier' : new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); };

/** Où se relève un défi. */
export function useGo() {
  const nav = useNav(); return (go: Challenge['go']) => { const a = useApp.getState();
    if (go === 'cards') nav.navigate('Cards', { n: 15 }); else if (go === 'words') { const due = allCards(a.cards).filter(c => (c.kind === 'mot' || c.kind === 'video') && a.cards[c.id].due <= Date.now()); const n = NOTIONS.filter(x => x.words.length && progressOf(x, a, levelOfUser(a)).state !== 'maitrise')[0]; due.length >= 8 || !n ? nav.navigate('Cards', { n: 15, kind: due.some(c => c.kind === 'mot') || !due.length ? 'mot' : 'video' }) : nav.navigate('Lesson', { id: n.id }); }
    else if (go === 'bases') nav.navigate('Tabs', { screen: 'Bases' } as never); else if (go === 'video') nav.navigate('Tabs', { screen: 'Pause' } as never); else if (go === 'exam') nav.navigate('Exam', { kind: 'full' });
    else if (go === 'review') nav.navigate('Session', { session: { title: 'Vos erreurs passées', objective: 'Corriger ce qui a été raté', reason: '', minutes: 15, blocks: [{ kind: 'errors', minutes: 15, label: 'Vos erreurs passées' }] } });
    else nav.navigate('Session', { session: buildSession(30, 'mixte', a.attempts, a.known, weakPart(a)) }); };
}
export const ChallengeRow = ({ x, reward }: { x: Challenge; reward: number }) => { const go = useGo(), ok = x.have >= x.goal; return <Pressable accessibilityRole="button" accessibilityLabel={`${x.label}, ${Math.min(x.have, x.goal)} sur ${x.goal}`} disabled={ok} onPress={() => { tap(); go(x.go); }} style={({ pressed }) => ({ gap: 6, minHeight: 44, justifyContent: 'center', opacity: pressed ? .7 : 1 })}><Row gap={8}><T v="smallb" style={{ flex: 1 }}>{x.label}</T><T v="small" c={ok ? C.ok : C.soft}>{ok ? 'Réussi' : `${x.have} / ${x.goal}`}</T>{ok ? <Icon n="check" c={C.ok} s={18} /> : <T v="smallb" c={C.coralDeep}>+{reward}</T>}</Row><Bar p={x.have / x.goal} h={8} c={ok ? C.ok : C.coral} label={x.label} /></Pressable>; };
export const GoalRow = ({ g }: { g: Goal }) => { const nav = useNav(); return <Pressable accessibilityRole="button" accessibilityLabel={`${g.title}, ${g.have} sur ${g.goal}`} onPress={() => { tap(); g.kind === 'notion' ? nav.navigate('Review', { topic: g.target }) : nav.navigate('Session', { session: skillSession(g.target as Skill) }); }} style={({ pressed }) => ({ gap: 6, opacity: pressed ? .7 : 1 })}><Row><View style={{ flex: 1 }}><T v="smallb">{g.title}</T><T v="small">{g.why} Objectif : 7 réussites sur 8.</T></View><T v="smallb">{g.have} / {g.goal}</T><Icon n="next" s={18} /></Row><Bar p={g.have / g.goal} h={8} c={C.navy} label={g.title} /></Pressable>; };
export function Gift() {
  const app = useApp(), done = app.gift === dayKey(Date.now()), ready = activeToday(app); const n = giftPoints(streak(app.sessions));
  return <Card style={{ backgroundColor: done ? C.white : C.sand }}><Row><Icon n="gift" c={done ? C.ok : C.coralDeep} s={30} /><View style={{ flex: 1 }}><T v="h3">Récompense du jour</T><T v="small" c={C.navy}>{done ? 'Reçue. La prochaine vous attend demain.' : ready ? `${n} points pour votre activité du jour.` : 'Terminez une activité pour l’ouvrir.'}</T></View>{done ? <Icon n="check" c={C.ok} /> : <Btn compact label={ready ? 'Ouvrir' : `+${n}`} disabled={!ready} onPress={() => { tap('ok'); app.claimGift(); }} style={{ width: 96 }} />}</Row></Card>;
}

export default function Home() {
  const app = useApp(), nav = useNav(), ins = useSafeAreaInsets(), wide = useWide(); const c = ctxOf(app), e = c.est, lv = levelOf(app.xp), st = streak(app.sessions), user = levelOfUser(app), next = toNext(app.points), evo = evolution(next.evolution);
  const now = Date.now(), key = dayKey(now), examToday = dayPlan(app.plan, new Date()).exam && !app.exams.some(x => dayKey(x.at) === key && x.kind === 'full'); const slot = nextSlot(app.plan);
  const due = dueTopics(app.topics), cards = Object.values(app.cards).filter(x => x.reps && x.due <= now).length, notion = nextNotion(app, user), video = rankVideos(VIDEOS, { themes: app.themes, level: user, done: app.videos })[0]; const goals = errorGoals(app, c.skills);
  const steps = nextSteps({ examToday: examToday && !!app.attempts.length, diagDone: e.ready || app.exams.length > 0, started: app.practice.length > 0, topicsDue: due.length, cardsDue: cards, level: user, notion: !!notion, videoToday: app.sessions.some(s => s.mode === 'video' && dayKey(s.at) === key) });
  const S = app.attempts.length ? buildSession(slot.minutes, slot.focus, app.attempts, app.known) : diagSession;
  const STEP: Record<StepKind, { t: string; d: string; cta: string; icon: IconName; go: () => void }> = {
    exam: { t: 'Examen blanc du jour', d: 'Deux heures, conditions réelles.', cta: 'Passer l’examen', icon: 'exam', go: () => nav.navigate('Exam', { kind: 'full' }) },
    diag: { t: 'Situez votre niveau', d: 'Dix-neuf questions, un quart d’heure. Le parcours s’adapte ensuite.', cta: 'Faire le diagnostic', icon: 'target', go: () => nav.navigate('Session', { session: diagSession }) },
    review: { t: `${pl(due.length, 'notion')} à revoir`, d: 'Maintenant, c’est le meilleur moment pour les ancrer.', cta: 'Réviser maintenant', icon: 'back', go: () => nav.navigate('Review', {}) },
    cards: { t: `${pl(cards, 'fiche')} à revoir`, d: `Environ ${pl(Math.max(1, Math.round(Math.min(20, cards) / 3)), 'minute')}.`, cta: 'Revoir mes fiches', icon: 'memo', go: () => nav.navigate('Cards', { n: 20 }) },
    notion: { t: notion?.title ?? '', d: notion ? `Leçon ${notion.cefr}, ${LEVEL_NAME[progressOf(notion, app, user).next].toLowerCase()}. ${notion.goal}` : '', cta: notion && progressOf(notion, app, user).state === 'encours' ? 'Continuer la leçon' : 'Commencer la leçon', icon: 'book', go: () => nav.navigate('Lesson', { id: notion!.id }) },
    toeic: { t: `TOEIC : ${S.title.toLowerCase()}, ${S.minutes} min`, d: `${S.objective}.`, cta: 'Commencer ma séance', icon: 'target', go: () => nav.navigate('Session', { session: S }) },
    video: { t: `Pause : ${video.title}`, d: `${minutesOf(video)}, ${video.channel}, niveau ${video.level}.`, cta: 'Regarder la vidéo', icon: 'tv', go: () => nav.navigate('Watch', { id: video.id }) },
  };
  const [first, ...rest] = steps, main = STEP[first]; const ws = weekStart(now), days = new Set(app.sessions.filter(s => s.at >= ws).map(s => dayKey(s.at))); const ch = challenges(c, weakPart(app)), mastered = masteredNotions(app, user).length;
  const Tile = ({ icon, n, l, go }: { icon: IconName; n: string; l: string; go: () => void }) => <Card label={`${l} : ${n}`} onPress={go} style={{ flexGrow: 1, flexBasis: '44%', padding: 14, gap: 2 }}><Icon n={icon} c={C.coralDeep} s={22} /><T v="num">{n}</T><T v="small">{l}</T></Card>;
  return <ScrollView style={{ flex: 1, backgroundColor: C.shell }} contentContainerStyle={{ paddingBottom: 34 }}>
    <View style={{ overflow: 'hidden', borderBottomLeftRadius: 34, borderBottomRightRadius: 34, backgroundColor: C.deep }}>
      <Svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="none" style={{ position: 'absolute' }}><Defs><LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#5672AE" /><Stop offset=".5" stopColor={C.navy} /><Stop offset="1" stopColor={C.deep} /></LinearGradient></Defs><Rect width={400} height={400} fill="url(#sea)" /><Path d="M0 400V372Q80 340 170 374T400 366V400Z" fill="#0A1330" /></Svg>
      <View style={{ width: '100%', maxWidth: 1080, alignSelf: 'center', paddingTop: ins.top + 10, paddingHorizontal: 18, paddingBottom: 26, gap: wide ? 4 : 2 }}>
        <Row><View style={{ flex: 1 }}><T v="h2" c={C.white}>{app.name ? `Bonjour ${app.name}` : 'Bonjour'}</T><T v="small" c="#DCE3F2">{pl(daysLeft(app.plan), 'jour')} avant l’examen</T></View><IconBtn n="cal" label="Calendrier" c={C.white} onPress={() => nav.navigate('Calendar')} /><IconBtn n="gear" label="Réglages" c={C.white} onPress={() => nav.navigate('Settings')} /></Row>
        <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'stretch', gap: wide ? 28 : 12 }}>
          <Row gap={14} style={wide ? { flex: 1 } : undefined}><Pressable accessibilityRole="button" accessibilityLabel={`Nilo, ${evo.name}. Voir son évolution`} onPress={() => { tap(); nav.navigate('Nilo'); }}><View style={wide ? null : { marginLeft: -22, marginRight: -14 }}><MyNilo size={wide ? 250 : 196} mood={days.has(key) ? 'joie' : 'calme'} /></View></Pressable>
            <View style={{ flex: 1, gap: 4 }}><T v="smallb" c={C.sand}>{evo.name}</T><T v="hero" adjustsFontSizeToFit numberOfLines={1}>{app.points}</T><T v="smallb" c="#DCE3F2">points Nilo</T><View style={{ marginTop: 8, gap: 6 }}><Bar p={next.pct} bg="#33477F" label="Vers la prochaine évolution" /><T v="small" c="#DCE3F2">Encore {next.left} avant la prochaine évolution, à {next.target}</T></View></View></Row>
          <View style={[{ backgroundColor: C.white, borderRadius: 24, padding: 18, gap: 10 }, wide ? { flex: 1 } : null]}><Row gap={10}><Icon n={main.icon} c={C.coralDeep} /><T v="smallb" c={C.coralDeep}>À faire maintenant</T></Row><T v="h2">{main.t}</T><T c={C.soft}>{main.d}</T><Btn big icon="play" label={main.cta} onPress={main.go} /></View>
        </View></View></View>
    <View style={{ width: '100%', maxWidth: 1080, alignSelf: 'center', padding: 18 }}><Cols left={<>
      <T v="h2">Ensuite</T>{rest.slice(0, 3).map(k => { const s = STEP[k]; return <Card key={k} label={s.t} onPress={s.go} style={{ paddingVertical: 14 }}><Row><Icon n={s.icon} c={C.mid} s={26} /><View style={{ flex: 1 }}><T v="h3" numberOfLines={2}>{s.t}</T><T v="small" numberOfLines={2}>{s.d}</T></View><Icon n="next" /></Row></Card>; })}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}><Tile icon="chart" n={e.ready ? String(e.total) : '–'} l={e.ready ? `TOEIC estimé, ± ${e.margin}` : 'TOEIC : à estimer'} go={() => nav.navigate('Tabs', { screen: 'Progres' } as never)} /><Tile icon="flame" n={String(st)} l={st > 1 ? 'jours de série' : 'jour de série'} go={() => nav.navigate('Rewards')} /><Tile icon="star" n={`Niv. ${lv.level}`} l={`${lv.into} / ${lv.need} XP`} go={() => nav.navigate('Rewards')} /><Tile icon="book" n={`${mastered} / ${NOTIONS.length}`} l="notions maîtrisées" go={() => nav.navigate('Tabs', { screen: 'Bases' } as never)} /></View>
      {goals.length > 0 && <Card style={{ gap: 14 }}><T v="h2">Vos objectifs ciblés</T>{goals.map(g => <GoalRow key={g.id} g={g} />)}</Card>}</>}
      right={<><Gift /><Card style={{ gap: 12 }}><Row style={{ justifyContent: 'space-between' }}><T v="h2">Objectifs du jour</T><Btn kind="ghost" compact label="Tout voir" onPress={() => nav.navigate('Rewards')} /></Row>{ch.day.map(x => <ChallengeRow key={x.id} x={x} reward={5} />)}</Card>
        <Card style={{ gap: 12 }}><Row style={{ justifyContent: 'space-between' }}><T v="h2">Cette semaine</T><T v="small">{days.size} / {app.plan.weeklyGoal} jours</T></Row><Row gap={6} style={{ alignItems: 'flex-start' }}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => { const k = dayKey(ws + i * 864e5 + 432e5), on = days.has(k), today = k === key, ex = (i + 1) % 7 === app.plan.examDay; return <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}><View style={{ width: '100%', maxWidth: 46, aspectRatio: 1, borderRadius: 14, backgroundColor: on ? C.navy : C.shell, borderWidth: 2.5, borderColor: today ? C.coral : on ? C.navy : C.sand, alignItems: 'center', justifyContent: 'center' }}><T v="smallb" c={on ? C.white : C.navy}>{d}</T></View>{ex && <T v="small" style={{ fontSize: 12 }}>blanc</T>}</View>; })}</Row></Card>
        <Card style={{ gap: 12 }}><T v="h2">Dernières activités</T>{app.sessions.length ? [...app.sessions].slice(-4).reverse().map(s => <Row key={s.id}><Icon n={ICON[s.mode]} c={C.mid} s={22} /><View style={{ flex: 1 }}><T v="smallb" numberOfLines={1}>{s.title}</T><T v="small">{ago(s.at)}</T></View>{s.n > 0 && <T v="smallb">{Math.round(s.ok / s.n * 100)} %</T>}</Row>) : <T c={C.soft}>Vos leçons, quiz et séances s’afficheront ici.</T>}</Card></>} /></View></ScrollView>;
}
