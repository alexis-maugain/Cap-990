import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Attempt, Group, Part } from '../types';
import { CORE, getQ, PART_INFO } from '../content';
import { examScore, skills } from '../engine/score';
import { diagnose, drift } from '../engine/endurance';
import { pause, play, spoken, stop } from '../services/audio';
import { syncSoon } from '../services/cloud';
import { Draft, useApp } from '../store';
import { Bar, Btn, C, fmt, Icon, IconBtn, Row, T, useTick, useWide, useAwake } from '../ui/kit';
import { useHold } from '../ui/exercise';
import { Choices, DIRECTIONS, Support } from '../ui/quiz';
import type { Routes } from './nav';

const READ_MS = 75 * 6e4;
export const examGroups = (kind: Draft['kind']): Group[] => CORE.filter(g => kind === 'full' || PART_INFO[g.part].section === (kind === 'listening' ? 'L' : 'R'));
export default function ExamScreen({ route, navigation }: NativeStackScreenProps<Routes, 'Exam'>) {
  useAwake(); useHold(); const wide = useWide(); const kind = route.params.kind; const all = useMemo(() => examGroups(kind), [kind]); const L = useMemo(() => all.filter(g => g.part <= 4), [all]), R = useMemo(() => all.filter(g => g.part > 4), [all]);
  const D = useRef<Draft>(useApp.getState().draft?.kind === kind ? { ...useApp.getState().draft! } : { kind, phase: L.length ? 'L' : 'R', gi: 0, answers: {}, times: {}, readingLeft: READ_MS, started: Date.now(), flags: [] }).current;
  const [, draw] = useState(0); const [go, setGo] = useState(false), [intro, setIntro] = useState<Part | null>(null), [qi, setQi] = useState(0), [state, setState] = useState<'audio' | 'gap'>('audio'), [menu, setMenu] = useState<null | 'grid' | 'end' | 'quit'>(null);
  const alive = useRef(true), done = useRef(false), end = useRef(0), gT = useRef(Date.now()), scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const list = D.phase === 'L' ? L : R, g = list[D.gi]; const save = () => { useApp.getState().set({ draft: { ...D, readingLeft: D.phase === 'R' && end.current ? Math.max(0, end.current - Date.now()) : D.readingLeft } }); };
  const track = () => { const dt = (Date.now() - gT.current) / g.qs.length; g.qs.forEach(q => { D.times[q.id] = (D.times[q.id] ?? 0) + dt; }); gT.current = Date.now(); };
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop(); }; }, []);
  useTick(go && D.phase === 'R', 1000); const left = D.phase === 'R' && end.current ? end.current - Date.now() : D.readingLeft;
  useEffect(() => { if (go && D.phase === 'R' && end.current && left <= 0) finish(); });
  async function listen() {
    let prev = D.gi ? L[D.gi - 1].part : 0;
    while (alive.current && D.gi < L.length) { const x = L[D.gi]; gT.current = Date.now(); setQi(0); setState('audio'); scroll.current?.scrollTo({ y: 0, animated: false });
      if (x.part !== prev) { setIntro(x.part); if (!await pause(7000)) return; setIntro(null); prev = x.part; }
      if (!await play(spoken(x.lines!, x.part), { gap: x.part <= 2 ? 800 : 350 })) return; setState('gap');
      if (x.part <= 2) { if (!await pause(5000)) return; } else for (let i = 0; i < x.qs.length; i++) { setQi(i); if (!await play([{ v: 'us-m', t: x.qs[i].stem }])) return; if (!await pause(x.qs[i].skill === 'graphic' ? 12000 : 8000)) return; }
      if (!alive.current) return; track(); if (D.gi === L.length - 1) break; D.gi++; save(); draw(n => n + 1); }
    if (!alive.current) return; if (!R.length) return finish(); D.phase = 'R'; D.gi = 0; read(); draw(n => n + 1);
  }
  const read = () => { end.current = Date.now() + D.readingLeft; gT.current = Date.now(); save(); };
  const start = () => { setGo(true); D.phase === 'L' ? listen() : read(); };
  const move = (n: number) => { if (n < 0 || n >= R.length) return; track(); D.gi = n; save(); setMenu(null); scroll.current?.scrollTo({ y: 0, animated: false }); draw(x => x + 1); };
  function finish() {
    if (done.current) return; done.current = true; stop(); track(); const st = useApp.getState(), at = Date.now(), id = 'e' + at; const qs = all.flatMap(x => x.qs); const sk = new Map(skills(st.attempts).map(s => [s.skill, s]));
    const usedR = R.length ? READ_MS - Math.max(0, end.current - at) : 0, mins = (L.length ? 45 : 0) + usedR / 6e4; const seen = new Set(st.attempts.map(a => a.q)); const A: Attempt[] = [];
    qs.forEach((q, i) => { const c = D.answers[q.id] ?? null; const b = { q: q.id, part: q.part, skill: q.skill, diff: q.diff, ok: c === q.answer, choice: c, ms: Math.round(D.times[q.id] ?? 0), at: at - qs.length + i, session: id, minute: Math.round((i + 1) / qs.length * mins), mode: 'exam' as const }; A.push(b.ok ? b : { ...b, cause: diagnose(b, { skillRate: sk.get(q.skill)?.p, skillN: sk.get(q.skill)?.n, session: A }) }); });
    const s = examScore(D.answers, qs, D.times), xp0 = st.xp, d = drift(A);
    st.addExam({ id, at, kind, ...s, answers: { ...D.answers }, times: { ...D.times }, minutes: Math.round(mins), blank: A.filter(a => a.choice == null).length, repeated: qs.filter(q => seen.has(q.id)).length > qs.length * .25 }, A);
    useApp.getState().log({ id, at, minutes: Math.round(mins), n: A.length, ok: A.filter(a => a.ok).length, avgMs: A.reduce((t, a) => t + a.ms, 0) / A.length, title: kind === 'full' ? 'Examen blanc' : kind === 'listening' ? 'Simulation Listening' : 'Simulation Reading', early: d.early, late: d.late, xp: useApp.getState().xp - xp0, mode: 'exam', target: kind === 'full' ? 120 : kind === 'listening' ? 45 : 75 });
    useApp.getState().settle(); syncSoon(); navigation.replace('Report', { id });
  }
  const num = (q: string) => all.flatMap(x => x.qs).findIndex(x => x.id === q) + 1; const answered = list.flatMap(x => x.qs).filter(q => D.answers[q.id] != null).length, count = list.flatMap(x => x.qs).length;
  const pick = (id: string, i: number) => { D.answers[id] = i; save(); draw(n => n + 1); };
  if (!go) return <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }}><ScrollView contentContainerStyle={{ padding: 24, gap: 16, flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: 560, alignSelf: 'center' }}>
    <T v="h1" c={C.white}>{D.gi || Object.keys(D.answers).length ? 'Reprendre l’examen' : kind === 'full' ? 'Examen blanc complet' : kind === 'listening' ? 'Simulation Listening' : 'Simulation Reading'}</T><T v="hero" c={C.coral}>{kind === 'full' ? '2 h' : kind === 'listening' ? '45 min' : '75 min'}</T>
    {[...(L.length ? ['Chaque audio passe une seule fois. La suite s’enchaîne sans vous attendre.'] : []), ...(R.length ? ['Reading : 75 minutes, navigation libre entre les questions.'] : []), 'Ni correction ni indice avant la fin.', 'Répondez toujours : une erreur ne retire aucun point.', 'Écouteurs branchés, téléphone en « ne pas déranger », pas de dictionnaire.'].map(t => <Row key={t} style={{ alignItems: 'flex-start' }}><Icon n="check" c={C.coral} s={22} /><T c={C.white} style={{ flex: 1 }}>{t}</T></Row>)}
    <Btn big label="Commencer l’examen" onPress={start} /><Btn kind="light" label="Plus tard" onPress={() => navigation.goBack()} /></ScrollView></SafeAreaView>;
  const split = wide && !!(g.docs || g.graphic || g.scene);
  return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell }}>
    <Row style={{ padding: 10, width: '100%', maxWidth: split ? 1080 : 640, alignSelf: 'center' }}><IconBtn n="close" label="Quitter l’examen" onPress={() => setMenu('quit')} /><View style={{ flex: 1, gap: 5 }}><T v="smallb">{D.phase === 'L' ? 'Listening' : 'Reading'} · Part {g.part}</T><Bar p={answered / count} h={6} c={C.navy} label="Questions répondues" /></View>{D.phase === 'R' ? <><T v="num" c={left < 5 * 6e4 ? C.bad : C.navy}>{fmt(left)}</T><IconBtn n="grid" label="Toutes les questions" onPress={() => setMenu('grid')} /></> : <T v="smallb">{answered} / {count}</T>}</Row>
    {intro ? <View style={{ flex: 1, justifyContent: 'center', padding: 28, gap: 10, maxWidth: 560, alignSelf: 'center' }}><T v="h1">Part {intro}</T><T v="h2" c={C.mid}>{PART_INFO[intro].name}</T><T>{DIRECTIONS[intro]}</T></View>
      : <ScrollView ref={scroll} contentContainerStyle={{ padding: 18, gap: 18, width: '100%', maxWidth: split ? 1080 : 640, alignSelf: 'center' }}>
        {D.phase === 'L' && <View style={{ backgroundColor: C.navy, borderRadius: 16, padding: 12 }}><T v="smallb" c={C.white} center>{state === 'audio' ? 'Écoute en cours' : 'Choisissez maintenant, la suite arrive'}</T></View>}
        <View style={{ flexDirection: split ? 'row' : 'column', gap: split ? 24 : 18, alignItems: split ? 'flex-start' : 'stretch' }}><View style={split ? { flex: 1.1 } : null}><Support g={g} player={false} /></View><View style={[{ gap: 18 }, split ? { flex: 1 } : null]}>{g.qs.map((q, i) => <View key={q.id} style={{ gap: 10, opacity: 1, padding: D.phase === 'L' && g.qs.length > 1 && state === 'gap' && qi === i ? 10 : 0, borderRadius: 20, backgroundColor: D.phase === 'L' && g.qs.length > 1 && state === 'gap' && qi === i ? C.sand : 'transparent' }}><Row style={{ alignItems: 'flex-start' }}><T v="h3" c={C.mid}>{num(q.id)}</T><T v="h3" style={{ flex: 1 }}>{q.part === 1 ? 'Look at the picture.' : q.part === 2 ? 'Mark your answer.' : q.stem}</T>
          {D.phase === 'R' && <IconBtn size={44} n="flag" label={D.flags.includes(q.id) ? 'Retirer le repère' : 'Marquer pour y revenir'} c={D.flags.includes(q.id) ? C.coralDeep : C.mist} onPress={() => { D.flags = D.flags.includes(q.id) ? D.flags.filter(x => x !== q.id) : [...D.flags, q.id]; save(); draw(n => n + 1); }} />}</Row><Choices q={q} value={D.answers[q.id] ?? null} onPick={n => pick(q.id, n)} /></View>)}</View></View></ScrollView>}
    {D.phase === 'R' && <Row style={{ padding: 14, borderTopWidth: 1, borderColor: C.sand, width: '100%', maxWidth: 640, alignSelf: 'center' }}><Btn kind="light" label="Précédent" disabled={!D.gi} onPress={() => move(D.gi - 1)} style={{ flex: 1 }} />{D.gi < R.length - 1 ? <Btn kind="navy" label="Suivant" onPress={() => move(D.gi + 1)} style={{ flex: 1 }} /> : <Btn label="Terminer" onPress={() => setMenu('end')} style={{ flex: 1 }} />}</Row>}
    {menu && <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(14,26,60,.72)', justifyContent: 'flex-end' }}><View style={{ backgroundColor: C.shell, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 14, maxHeight: '85%', width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      {menu === 'grid' ? <><T v="h2">{count - answered} sans réponse, {D.flags.length} à revoir</T><ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{R.flatMap((x, gi) => x.qs.map(q => { const a = D.answers[q.id] != null, f = D.flags.includes(q.id); return <Pressable key={q.id} accessibilityRole="button" accessibilityLabel={`Question ${num(q.id)}${a ? ', répondue' : ''}${f ? ', à revoir' : ''}`} onPress={() => move(gi)} style={{ width: 46, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: a ? C.navy : C.white, borderWidth: 3, borderColor: f ? C.coral : a ? C.navy : C.sand }}><T v="smallb" c={a ? C.white : C.navy}>{num(q.id)}</T></Pressable>; }))}</ScrollView><Btn label="Terminer l’examen" onPress={() => setMenu('end')} /><Btn kind="ghost" label="Revenir à la question" onPress={() => setMenu(null)} /></>
        : menu === 'end' ? <><T v="h2">Rendre la copie ?</T><T>{count - answered ? `${count - answered} questions sont encore sans réponse. Cochez au moins une hypothèse partout.` : 'Toutes les questions ont une réponse.'} Il reste {fmt(left)}.</T><Btn label="Terminer et voir mon score" onPress={finish} /><Btn kind="light" label="Continuer" onPress={() => setMenu(null)} /></>
        : <><T v="h2">Quitter l’examen ?</T><T>Vos réponses sont gardées. Vous reprendrez là où vous en étiez, mais le score sera moins représentatif.</T><Btn label="Rester" onPress={() => setMenu(null)} /><Btn kind="light" label="Mettre de côté" onPress={() => { track(); save(); navigation.goBack(); }} /></>}</View></View>}
  </SafeAreaView>;
}
