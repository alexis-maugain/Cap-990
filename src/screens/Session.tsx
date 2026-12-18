import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Attempt, Group } from '../types';
import { BANK, PART_INFO } from '../content';
import { DIAG_GROUPS, pickNext, similar } from '../engine/coach';
import { drift, FOCUS } from '../engine/endurance';
import { levelOf } from '../engine/game';
import { queue } from '../engine/srs';
import { allCards, useApp } from '../store';
import { syncSoon } from '../services/cloud';
import { reschedule } from '../services/notify';
import { stop } from '../services/audio';
import { Bar, Btn, C, fmt, Row, T, tap, Top, useTick, useWide, useAwake } from '../ui/kit';
import { useHold } from '../ui/exercise';
import { MyNilo } from '../ui/Nilo';
import { Choices, Correction, DIRECTIONS, Support, Transcript } from '../ui/quiz';
import { CardRunner } from './Cards';
import type { Routes } from './nav';

export default function SessionScreen({ route, navigation }: NativeStackScreenProps<Routes, 'Session'>) {
  useAwake(); useHold(); const wide = useWide(); const { session: S } = route.params, app = useApp(); const id = useRef('s' + Date.now()).current, xp0 = useRef(app.xp).current, p0 = useRef(app.points).current;
  const clock = useRef({ ms: 0, t: Date.now(), on: true }), blockAt = useRef(0), used = useRef(new Set<string>()), mine = useRef<Attempt[]>([]), qT = useRef(0), cardsDone = useRef(0);
  const [bi, setBi] = useState(0), [g, setG] = useState<Group | null>(null), [qi, setQi] = useState(0), [ans, setAns] = useState<(number | null)[]>([]), [fb, setFb] = useState<(Attempt | null)[] | null>(null), [bye, setBye] = useState(false), [party, setParty] = useState(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null); useTick(true);
  const el = () => clock.current.ms + (clock.current.on ? Date.now() - clock.current.t : 0), min = () => el() / 6e4; const block = S.blocks[bi]; const silent = !!(S.endurance || S.diag);
  useEffect(() => { const s = AppState.addEventListener('change', st => { const c = clock.current; if (st === 'active' && !c.on) { c.t = Date.now(); c.on = true; } else if (st !== 'active' && c.on) { c.ms += Date.now() - c.t; c.on = false; } }); return () => { s.remove(); stop(); }; }, []);
  const load = (n: Group) => { used.current.add(n.id); setG(n); setQi(0); setAns(n.qs.map(() => null)); setFb(null); qT.current = el(); times.current = {}; scroll.current?.scrollTo({ y: 0, animated: false }); };
  const times = useRef<Record<number, number>>({});
  const asked = useRef(0);
  const find = (b: number): Group | null => { if (S.diag) return BANK.find(x => DIAG_GROUPS.includes(x.id) && !used.current.has(x.id)) ?? null; const k = S.blocks[b];
    const parts = S.endurance ? [([1, 2, 3, 4, 5, 6, 7] as const)[Math.min(6, Math.floor(used.current.size % 7))]] : k.parts;
    const o = { attempts: useApp.getState().attempts, used: used.current, known: app.known }; return pickNext({ ...o, parts, skill: k.skill, errors: k.kind === 'errors' }) ?? (k.kind === 'errors' || k.skill ? null : pickNext({ ...o, parts: k.parts })); };
  const enter = (b: number) => { stop(); if (b >= S.blocks.length) return finish(); blockAt.current = min(); setBi(b); const k = S.blocks[b]; if (k.kind === 'cards' || k.kind === 'focus') { setG(null); return; } const n = find(b); n ? load(n) : enter(b + 1); };
  useEffect(() => enter(0), []);
  const next = () => { if (min() >= S.minutes && !S.diag) return finish(); if (min() - blockAt.current >= block.minutes) return enter(bi + 1); const n = find(bi); n ? load(n) : enter(bi + 1); };
  const submit = (final: (number | null)[]) => { if (!g) return; stop(); const at = Date.now(); asked.current += g.qs.length;
    // à l'entraînement, une question passée n'est ni comptée ni enregistrée ; au diagnostic et en endurance, c'est une absence de réponse
    const out = g.qs.map((q, i) => { if (final[i] == null && !silent) return null; const a = useApp.getState().answer({ q: q.id, part: q.part, skill: q.skill, diff: q.diff, ok: final[i] === q.answer, choice: final[i], ms: Math.round(times.current[i] ?? 0), at: at + i, session: id, minute: Math.round(min()), mode: S.diag ? 'diag' : 'train' }, mine.current); mine.current.push(a); return a; });
    if (silent || out.every(a => !a)) return next(); const all = out.every(a => a?.ok); tap(all ? 'ok' : 'bad'); if (all) setParty(p => p + 1); setFb(out); scroll.current?.scrollTo({ y: 0, animated: true }); };
  const pick = (c: number) => { if (!g) return; const n = [...ans]; n[qi] = c; setAns(n); };
  const skip = () => { if (!g) return; const n = [...ans]; n[qi] = null; setAns(n); mark(); if (qi + 1 >= g.qs.length) submit(n); else setQi(qi + 1); };
  const mark = () => { times.current[qi] = (times.current[qi] ?? 0) + el() - qT.current; qT.current = el(); };
  const step = (d: number) => { mark(); const n = qi + d; if (n >= g!.qs.length) return submit(ans); setQi(n); };
  const closed = useRef(false);
  function finish() { if (closed.current) return; closed.current = true; stop(); const xs = mine.current, st = useApp.getState();
    if (!xs.length && !cardsDone.current) { navigation.goBack(); return; } const d = drift(xs), lv = levelOf(xp0).level;
    st.log({ id, at: Date.now(), minutes: Math.round(min() * 10) / 10, n: xs.length, ok: xs.filter(a => a.ok).length, avgMs: xs.length ? xs.reduce((t, a) => t + a.ms, 0) / xs.length : 0, title: S.title, early: d.early, late: d.late, xp: st.xp - xp0, mode: S.diag ? 'diag' : S.endurance ? 'endurance' : 'train', target: S.minutes, points: st.points - p0 });
    const news = useApp.getState().settle(); if (S.diag) useApp.getState().set({ onboarded: true }); syncSoon(); reschedule(useApp.getState()).catch(() => {});
    navigation.replace('Summary', { id, news: { ...news, points: useApp.getState().points - p0 }, level: [lv, levelOf(useApp.getState().xp).level] }); }
  const pct = S.diag ? used.current.size / DIAG_GROUPS.length : min() / S.minutes; const q = g?.qs[qi]; const split = wide && !!g && !!(g.docs || g.graphic || g.scene); const spent = q && !fb ? (times.current[qi] ?? 0) + el() - qT.current : 0, target = q ? PART_INFO[q.part].target * 1000 : 0;
  const side = g && q ? <><Support g={g} auto={!fb} /></> : null;
  const ask = g && q ? <View style={{ gap: 14 }}><Row style={{ justifyContent: 'space-between' }}><T v="smallb" c={C.soft}>Question {asked.current + qi + 1}{g.qs.length > 1 ? `, ${qi + 1} sur ${g.qs.length} pour ce support` : ''}</T><T v="smallb" c={spent > target ? C.coralDeep : C.soft} accessibilityLabel={`Temps passé ${fmt(spent)}, repère ${fmt(target)}`}>{fmt(spent)} / {fmt(target)}</T></Row>
    <T v="small" style={{ fontStyle: 'italic' }}>{DIRECTIONS[q.part]}</T><T v={q.part === 5 ? 'h2' : 'h3'} style={q.part === 5 ? { lineHeight: 31 } : undefined}>{q.part === 1 ? 'Quelle phrase décrit la photo ?' : q.part === 2 ? 'Quelle réponse convient ?' : q.part === 6 ? `Que faut-il au numéro ${q.stem} ?` : q.stem}</T><Choices q={q} value={ans[qi]} onPick={pick} /></View> : null;
  return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell }}>
    <Top title={block?.label ?? S.title} onClose={() => mine.current.length || cardsDone.current ? setBye(true) : navigation.goBack()} right={<T v="h3" c={C.soft}>{S.diag ? `${used.current.size} / ${DIAG_GROUPS.length}` : fmt(Math.max(0, S.minutes * 6e4 - el()))}</T>} />
    <View style={{ paddingHorizontal: 18, width: '100%', maxWidth: 640, alignSelf: 'center' }}><Bar p={pct} h={8} label="Avancement de la séance" /></View>
    {bye ? <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 14, maxWidth: 520, alignSelf: 'center' }}><View style={{ alignItems: 'center' }}><MyNilo size={150} /></View><T v="h1" center>On s’arrête là ?</T><T center>Tout ce que vous avez fait est enregistré et compte déjà.</T><Btn label="Continuer la séance" onPress={() => setBye(false)} /><Btn kind="ghost" label="Terminer et voir le bilan" onPress={() => S.diag ? navigation.goBack() : finish()} /></View>
      : block?.kind === 'cards' ? <CardRunner key={bi} cards={queue(allCards(app.cards), app.cards, Math.max(6, block.minutes * 3))} until={() => min() - blockAt.current >= block.minutes} onCard={() => { cardsDone.current++; }} onDone={() => enter(bi + 1)} />
      : block?.kind === 'focus' ? <Breath key={bi} i={used.current.size % FOCUS.length} onDone={() => enter(bi + 1)} />
      : g && q ? <><ScrollView ref={scroll} contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 30, width: '100%', maxWidth: split && !fb ? 1080 : 640, alignSelf: 'center' }}>
        {fb ? <>{party > 0 && fb.every(a => a?.ok) && <View style={{ alignItems: 'center' }}><MyNilo size={120} mood="joie" party={party} /></View>}
          {fb.map((a, i) => <View key={g.qs[i].id} style={{ gap: 12, paddingBottom: 8 }}><Correction q={g.qs[i]} g={g} a={a ?? undefined} onSimilar={a?.ok ? undefined : () => { const n = similar(g.qs[i].id, useApp.getState().attempts, used.current); n ? load(n) : next(); }} /></View>)}
          <Transcript g={g} />{g.lines && <Support g={g} auto={false} />}{!g.lines && g.docs && <Support g={g} />}</>
          : split ? <View style={{ flexDirection: 'row', gap: 22, alignItems: 'flex-start' }}><View style={{ flex: 1.1 }}>{side}</View><View style={{ flex: 1 }}>{ask}</View></View> : <>{side}{ask}</>}
      </ScrollView>
      <View style={{ padding: 14, borderTopWidth: 1, borderColor: C.sand, width: '100%', maxWidth: 640, alignSelf: 'center' }}>{fb ? <Btn label="Continuer" onPress={next} /> : <Row gap={8}>{qi > 0 && <Btn kind="light" compact label="Précédente" onPress={() => step(-1)} style={{ flex: 1 }} />}<Btn kind="light" compact={qi > 0} label={S.diag ? 'Je ne sais pas' : 'Passer'} onPress={skip} style={{ flex: 1 }} /><Btn label={qi < g.qs.length - 1 ? 'Suivante' : 'Valider'} disabled={ans[qi] == null} onPress={() => step(1)} style={{ flex: 1.5 }} /></Row>}</View></> : null}
  </SafeAreaView>;
}
function Breath({ i, onDone }: { i: number; onDone: () => void }) {
  const f = FOCUS[i], t0 = useRef(Date.now()).current; useTick(true, 250); const left = f.s - (Date.now() - t0) / 1000; const { stage, skin } = useApp();
  return <View style={{ flex: 1, justifyContent: 'center', padding: 28, gap: 16, maxWidth: 520, alignSelf: 'center' }}><View style={{ alignItems: 'center' }}><MyNilo size={190} mood="dort" /></View><T v="h1" center>{f.t}</T><T center style={{ fontSize: 18, lineHeight: 27 }}>{f.d}</T><T v="num" center c={C.mid}>{left > 0 ? fmt(left * 1000) : 'Prêt'}</T><Btn label={left > 0 ? 'Reprendre maintenant' : 'Reprendre'} onPress={onDone} /></View>;
}
