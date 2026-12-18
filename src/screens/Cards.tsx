import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Card as TCard } from '../types';
import { KIND_LABEL } from '../content/cards';
import { checkRecall, Grade, Mode, modeFor, queue, status, STATUS_LABEL } from '../engine/srs';
import { allCards, useApp } from '../store';
import { Bar, Btn, C, F, Row, T, tap, Top } from '../ui/kit';
import { MyNilo } from '../ui/Nilo';
import { useHold } from '../ui/exercise';
import { begin, Gain, Gains, wrapUp } from './Result';
import type { Routes } from './nav';

export function CardRunner({ cards, onDone, until, onCard, recallOnly }: { cards: TCard[]; onDone: (n: number) => void; until?: () => boolean; onCard?: () => void; recallOnly?: boolean }) {
  useHold(); const list = useRef([...cards]).current; const [i, setI] = useState(0), [open, setOpen] = useState(false), [txt, setTxt] = useState(''), [res, setRes] = useState<boolean | null>(null); const grade = useApp(s => s.grade); const c = list[i];
  const mode = useRef<Mode>('flash'); const last = useRef(-1); if (c && last.current !== i) { last.current = i; mode.current = recallOnly && c.cloze ? 'recall' : modeFor(c, useApp.getState().cards[c.id]); }
  useEffect(() => { if (!list.length) onDone(0); }, []); if (!c) return null; const recall = mode.current === 'recall';
  const go = (g: Grade) => { grade(c.id, g, c.cloze ? mode.current : g === 3 ? 'recall' : 'flash'); onCard?.(); if (g === 0 && list.filter(x => x.id === c.id).length < 3) list.push(c); setOpen(false); setTxt(''); setRes(null); if (i + 1 >= list.length || until?.()) onDone(i + 1); else setI(i + 1); };
  const check = () => { const ok = checkRecall(txt, c.cloze!); setRes(ok); setOpen(true); tap(ok ? 'ok' : 'bad'); };
  return <View style={{ flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' }}><ScrollView contentContainerStyle={{ padding: 18, gap: 14, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
    <Row style={{ justifyContent: 'space-between' }}><T v="small">{KIND_LABEL[c.kind]} · {recall ? 'de mémoire' : 'découverte'}</T><T v="small">{i + 1} / {list.length}</T></Row>
    <View style={{ backgroundColor: C.navy, borderRadius: 28, padding: 24, gap: 16, flexGrow: 1, minHeight: 300, justifyContent: 'center' }}>
      {recall && !open ? <><T c={C.sand}>{c.back}</T><T v="h2" c={C.white} style={{ lineHeight: 30 }}>{c.ex}</T></> : <><T v={c.front.length > 60 ? 'h2' : 'h1'} c={C.white}>{c.front}</T>{open && <><View style={{ height: 1, backgroundColor: C.mid }} /><T c={C.white} style={{ fontSize: 18, lineHeight: 27 }}>{c.back}</T>{c.ex && <T c={C.sand}>{c.cloze ? c.ex.replace('___', `[${c.cloze}]`) : c.ex}</T>}{c.mnemo && <T v="bold" c="#FFB79C">{c.mnemo}</T>}</>}</>}
    </View>
    {recall && !open && <TextInput accessibilityLabel="Mot manquant" value={txt} onChangeText={setTxt} onSubmitEditing={() => txt.trim() && check()} autoFocus autoCapitalize="none" autoCorrect={false} spellCheck={false} placeholder="Tapez le mot manquant" placeholderTextColor={C.soft} style={{ backgroundColor: C.white, borderRadius: 18, borderWidth: 2, borderColor: C.dune, padding: 16, fontSize: 18, fontFamily: F.m, color: C.navy }} />}
    {res != null && <T v="h3" center c={res ? C.ok : C.bad}>{res ? 'Retrouvé de mémoire' : `Attendu : ${c.cloze}${txt.trim() ? `, vous avez écrit « ${txt.trim()} »` : ''}`}</T>}
  </ScrollView><View style={{ padding: 14, gap: 8 }}>{!open ? recall ? <Row><Btn kind="light" label="Je ne sais plus" onPress={() => { setRes(false); setOpen(true); }} style={{ flex: 1 }} /><Btn label="Vérifier" disabled={!txt.trim()} onPress={check} style={{ flex: 1 }} /></Row> : <Btn label="Retourner la fiche" onPress={() => setOpen(true)} />
    : recall ? <Btn label="Continuer" onPress={() => go(res ? 2 : 0)} /> : <><T v="small" center>L’aviez-vous en tête avant de retourner ?</T><Row gap={8}>{(['Oublié', 'Difficile', 'Bien', 'Facile'] as const).map((l, g) => <Btn key={l} kind={g === 2 ? 'navy' : 'light'} label={l} onPress={() => go(g as Grade)} style={{ flex: 1, minWidth: 0 }} compact />)}</Row></>}</View></View>;
}
export default function CardsScreen({ route, navigation }: NativeStackScreenProps<Routes, 'Cards'>) {
  const app = useApp(); const pool = allCards(app.cards), test = route.params.kind === 'test';
  const cards = useRef(test ? pool.filter(c => c.cloze && app.cards[c.id]?.reps).sort((a, b) => app.cards[a.id].stability - app.cards[b.id].stability).slice(0, route.params.n) : queue(route.params.kind ? pool.filter(c => c.kind === route.params.kind) : pool, app.cards, route.params.n)).current; const [done, setDone] = useState<number | null>(null), [gain, setGain] = useState<Gain | null>(null); const s0 = useRef(begin()).current, count = useRef(0);
  const title = test ? 'Test de mémoire' : route.params.kind ? KIND_LABEL[route.params.kind as TCard['kind']] : 'Fiches du jour';
  const close = () => count.current ? wrapUp(s0, { title, mode: 'cards', n: 0, ok: 0 }) : null; const finish = (n: number) => { setGain(close()); setDone(n); };
  return <SafeAreaView style={{ flex: 1, backgroundColor: C.shell }}><Top title={title} onClose={() => { if (done == null) close(); navigation.goBack(); }} />
    {done == null ? <CardRunner cards={cards} onDone={finish} onCard={() => { count.current++; }} recallOnly={test} /> : <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14, width: '100%', maxWidth: 520, alignSelf: 'center' }}><View style={{ alignItems: 'center' }}><MyNilo size={170} mood="joie" party={1} /></View><T v="h1" center>{done ? 'Fiches terminées' : 'Rien à revoir ici'}</T>
      {gain && <Gains g={gain} />}{done > 0 && cards.slice(0, 8).map(c => <Row key={c.id} style={{ justifyContent: 'space-between' }}><T v="smallb" numberOfLines={1} style={{ flex: 1 }}>{c.front}</T><T v="small">{STATUS_LABEL[status(app.cards[c.id])]}</T></Row>)}<T center v="small">Une fiche est « maîtrisée » après deux rappels de mémoire réussis à au moins six jours d’intervalle.</T><Btn label="Terminer" onPress={() => navigation.goBack()} /></ScrollView>}</SafeAreaView>;
}
