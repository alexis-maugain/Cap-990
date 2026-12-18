import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import type { Ex, Practice } from '../types';
import { writtenOk } from '../engine/learn';
import { hasVoices, play, stop } from '../services/audio';
import { useApp, useBusy } from '../store';
import { Bar, Btn, C, F, Icon, Row, T, tap, useAwake, useWide } from './kit';
import { MyNilo } from './Nilo';

/** Résultat d'une question : première tentative uniquement. given = ce que l'élève a répondu, null si passée. */
export type Outcome = { e: Ex; ok: boolean; given: string | null; why?: string };
export const rightAnswer = (e: Ex) => e.choices ? e.choices[e.answer!] : e.accept![0];
/** Un « busy » tant qu'un exercice est à l'écran : l'évolution de Nilo attend la fin. */
export const useHold = () => useEffect(() => useBusy.getState().hold(), []);
const web = Platform.OS === 'web';

/** Phrase avec un trou, rempli après correction. */
const Blank = ({ text, fill, ok }: { text: string; fill?: string; ok?: boolean }) => {
  const [a, b = ''] = text.split('___'); if (!text.includes('___')) return <T v="h2" style={{ lineHeight: 30 }}>{text}</T>;
  return <T v="h2" style={{ lineHeight: 32 }}>{[a, <T key="b" v="h2" c={fill ? ok ? C.ok : C.bad : C.coralDeep} style={{ textDecorationLine: fill ? 'underline' : 'none' }}>{fill ?? '______'}</T>, b]}</T>;
};
export function AudioBtn({ e, auto, after }: { e: Ex; auto: boolean; after: boolean }) {
  const [on, setOn] = useState(false), [show, setShow] = useState(false); const alive = useRef(true);
  const go = async (rate: number) => { setOn(true); await play(e.lines!, { rate, gap: 350 }); if (alive.current) setOn(false); };
  useEffect(() => { alive.current = true; const t = auto && hasVoices() ? setTimeout(() => go(1), 350) : undefined; return () => { alive.current = false; clearTimeout(t); stop(); }; }, []);
  const mute = !hasVoices();
  return <View style={{ backgroundColor: C.navy, borderRadius: 22, padding: 14, gap: 10 }}>
    <Row gap={10}><Pressable accessibilityRole="button" accessibilityLabel={on ? 'Arrêter l’audio' : 'Écouter'} onPress={() => { tap(); if (on) { stop(); setOn(false); } else go(1); }} style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}><Icon n={on ? 'pause' : 'play'} c={C.deep} s={26} /></Pressable>
      <T c={C.white} v="smallb" style={{ flex: 1 }}>{mute ? 'Aucune voix anglaise sur cet appareil. Installez-en une dans les réglages vocaux.' : on ? 'Écoutez bien…' : 'Réécoutez autant que nécessaire.'}</T>
      {!mute && <Pressable accessibilityRole="button" accessibilityLabel="Écouter lentement" onPress={() => { tap(); go(.7); }} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.mid, justifyContent: 'center' }}><T v="smallb" c={C.white}>Lent</T></Pressable>}</Row>
    {mute && !after && !show && e.type !== 'gap' && <Btn kind="light" label="Lire la transcription à la place" onPress={() => setShow(true)} />}
    {(after || show) && <View style={{ gap: 4 }}>{e.lines!.map((l, i) => <T key={i} c={C.white}>{l.t}</T>)}</View>}
  </View>;
}

export function Choice({ i, label, sel, good, bad, dim, onPress, letter }: { i: number; label: string; sel: boolean; good?: boolean; bad?: boolean; dim?: boolean; onPress?: () => void; letter?: string }) {
  const edge = good ? C.ok : bad ? C.bad : sel ? C.navy : C.sand;
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked: sel, disabled: !onPress }} accessibilityLabel={label} disabled={!onPress} onPress={() => { tap(); onPress?.(); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, borderWidth: 2, borderColor: edge, backgroundColor: good ? C.okBg : bad ? C.badBg : sel ? '#E6EBF7' : C.white, opacity: pressed ? .8 : dim ? .55 : 1 })}>
    <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: good ? C.ok : bad ? C.bad : sel ? C.navy : C.dune, backgroundColor: good ? C.ok : bad ? C.bad : sel ? C.navy : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{good || bad ? <Icon n={good ? 'check' : 'close'} c={C.white} s={16} /> : <T v="smallb" c={sel ? C.white : C.soft}>{letter ?? 'ABCD'[i]}</T>}</View>
    <T style={{ flex: 1 }} v={sel || good ? 'bold' : 'body'}>{label}</T></Pressable>;
}

/** Déroule une liste d'exercices : valider, passer, corriger tout de suite, puis retenter une fois les questions ratées. */
export function Runner({ list, kind, again = true, onDone, onClip, onLeave, title }: { list: Ex[]; kind: Practice['kind']; again?: boolean; title: string; onDone: (r: Outcome[]) => void; onClip?: (c: [number, number]) => void; onLeave: () => void }) {
  useAwake(); useHold(); const wide = useWide();
  const [queue, setQueue] = useState(() => list.map(e => ({ e, retry: false, late: false }))), [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null), [txt, setTxt] = useState(''), [built, setBuilt] = useState<number[]>([]), [res, setRes] = useState<{ ok: boolean; pts: number } | null>(null), [bye, setBye] = useState(false);
  const out = useRef(new Map<string, Outcome>()), streak = useRef(0), scroll = useRef<React.ComponentRef<typeof ScrollView>>(null); const practise = useApp(s => s.practise);
  const { e, retry, late } = queue[i]; const words = built.map(k => e.tokens![k]).join(' '); const given = e.choices ? pick == null ? '' : e.choices[pick] : e.type === 'order' ? words : txt.trim();
  const ready = e.type === 'order' ? built.length === e.tokens!.length : !!given;
  const next = () => {
    stop(); if (i + 1 >= queue.length) return onDone(list.map(x => out.current.get(x.id) ?? { e: x, ok: false, given: null }));
    setI(i + 1); setPick(null); setTxt(''); setBuilt([]); setRes(null); scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const check = () => {
    if (!ready || res) return; stop(); const ok = e.choices ? pick === e.answer : writtenOk(e, given); const pts = practise(e, ok, kind); streak.current = ok ? streak.current + 1 : 0; tap(ok ? 'ok' : 'bad');
    if (!retry) { out.current.set(e.id, { e, ok, given, why: e.choices && !ok ? e.wrong?.[pick!] : undefined }); if (!ok && again) setQueue(q => [...q, { e, retry: true, late: false }]); }
    setRes({ ok, pts }); setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
  };
  /** Passer renvoie la question à la fin ; passée deux fois, elle compte comme sans réponse. */
  const skip = () => { if (retry) return next(); if (late) { out.current.set(e.id, { e, ok: false, given: null }); return next(); } const q = [...queue]; q.splice(i, 1); const at = q.findIndex((x, k) => k >= i && x.retry); q.splice(at < 0 ? q.length : at, 0, { e, retry: false, late: true }); stop(); setQueue(q); setPick(null); setTxt(''); setBuilt([]); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const key = useRef<(k: KeyboardEvent) => void>(() => {});
  key.current = k => {
    if (k.repeat || bye) return; const el = document.activeElement, inInput = el?.tagName === 'INPUT';
    if (k.key === 'Enter') { if (el?.getAttribute('role') === 'button') return; k.preventDefault(); res ? next() : check(); }
    else if (!inInput && !res && e.choices && /^[1-4]$/.test(k.key) && Number(k.key) <= e.choices.length) setPick(Number(k.key) - 1);
  };
  useEffect(() => { if (!web) return; const h = (k: KeyboardEvent) => key.current(k); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  useEffect(() => () => stop(), []);
  const done = [...out.current.keys()].length, n = list.length, prev = queue[i - 1]?.e.lines; const same = !!e.lines && JSON.stringify(prev) === JSON.stringify(e.lines);
  if (bye) return <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 14, width: '100%', maxWidth: 520, alignSelf: 'center' }}><View style={{ alignItems: 'center' }}><MyNilo size={150} /></View><T v="h1" center>On s’arrête là ?</T><T center>Vos bonnes réponses sont déjà enregistrées. Le bonus de fin demande d’aller au bout.</T><Btn label="Continuer" onPress={() => setBye(false)} /><Btn kind="ghost" label="Quitter" onPress={onLeave} /></View>;

  const support = e.passage || e.lines ? <View style={{ gap: 12 }}>
    {e.passage && <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 16, gap: 8 }}>{e.passage.split('\n').filter(Boolean).map((p, k) => <T key={k} style={{ fontSize: 17, lineHeight: 26 }}>{p}</T>)}</View>}
    {e.lines && <AudioBtn key={same ? 'same' : e.id + retry} e={e} auto={!same} after={!!res} />}</View> : null;
  const body = <View style={{ gap: 14 }}>
    <T v="smallb" c={C.soft}>{e.ask}</T>
    {e.text && (e.type === 'gap' || e.text.includes('___') ? <Blank text={e.text} fill={res ? rightAnswer(e) : e.type !== 'gap' ? undefined : txt.trim() || undefined} ok={res ? true : undefined} /> : <T v="h2" style={{ lineHeight: 29 }}>{e.text}</T>)}
    {e.type === 'gap' && e.hint && <Row gap={8}><Icon n="chat" c={C.soft} s={18} /><T c={C.soft} style={{ flex: 1 }}>{e.hint}</T></Row>}
    {e.choices && <View style={{ gap: 9, flexDirection: e.type === 'tf' ? 'row' : 'column' }}>{e.choices.map((c, k) => <View key={c} style={e.type === 'tf' ? { flex: 1 } : undefined}><Choice i={k} label={c} sel={pick === k} good={!!res && k === e.answer} bad={!!res && pick === k && k !== e.answer} dim={!!res && k !== e.answer && k !== pick} onPress={res ? undefined : () => setPick(k)} /></View>)}</View>}
    {e.type === 'gap' && <TextInput key={e.id + retry + late} accessibilityLabel="Votre réponse" value={txt} onChangeText={setTxt} editable={!res} autoFocus={web} onSubmitEditing={web ? undefined : check} submitBehavior="submit" autoCapitalize="none" autoCorrect={false} autoComplete="off" spellCheck={false} placeholder="Tapez ici" placeholderTextColor={C.soft} style={{ backgroundColor: res ? res.ok ? C.okBg : C.badBg : C.white, borderRadius: 18, borderWidth: 2, borderColor: res ? res.ok ? C.ok : C.bad : C.dune, padding: 15, fontSize: 18, fontFamily: F.m, color: C.navy }} />}
    {e.type === 'order' && <>
      <View accessibilityLabel={`Votre phrase : ${words || 'vide'}`} style={{ minHeight: 66, borderRadius: 18, borderWidth: 2, borderStyle: built.length ? 'solid' : 'dashed', borderColor: res ? res.ok ? C.ok : C.bad : C.dune, backgroundColor: res ? res.ok ? C.okBg : C.badBg : C.white, padding: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>{built.length ? built.map((k, at) => <Token key={at} label={e.tokens![k]} on onPress={res ? undefined : () => setBuilt(built.filter((_, x) => x !== at))} />) : <T c={C.soft}>Touchez les mots dans l’ordre</T>}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, minHeight: 46 }}>{e.tokens!.map((t, k) => built.includes(k) ? null : <Token key={k} label={t} onPress={res ? undefined : () => setBuilt([...built, k])} />)}</View></>}
    {res && <View accessibilityLiveRegion="polite" style={{ borderRadius: 22, padding: 16, gap: 8, backgroundColor: res.ok ? C.okBg : C.badBg }}>
      <Row gap={10}><MyNilo size={74} mood={res.ok ? streak.current >= 5 ? 'fier' : 'joie' : 'oups'} party={res.ok ? i + 1 : 0} /><View style={{ flex: 1 }}><T v="h2" c={res.ok ? C.ok : C.bad}>{res.ok ? streak.current >= 5 ? `${streak.current} d’affilée !` : retry ? 'Rattrapé !' : 'Bonne réponse' : 'Pas cette fois'}</T>{res.pts > 0 && <T v="smallb" c={C.ok}>+{res.pts} point{res.pts > 1 ? 's' : ''}</T>}{!res.ok && <T v="small" c={C.navy}>{retry ? 'Cette notion reviendra dans vos révisions.' : again ? 'La question reviendra à la fin. Aucun point perdu.' : 'Aucun point perdu.'}</T>}</View></Row>
      {!res.ok && <><T><T v="bold">Réponse : </T>{e.accept?.[0] ?? rightAnswer(e)}</T>{!e.choices && <T c={C.soft}>Vous avez écrit : {given}</T>}{e.choices && !!e.wrong?.[pick!] && e.wrong[pick!] !== e.why && <T>{e.wrong[pick!]}</T>}</>}
      <T>{e.why}</T>{e.clip && onClip && <Btn kind="light" icon="play" label="Revoir le passage" onPress={() => onClip(e.clip!)} />}</View>}
  </View>;
  return <View style={{ flex: 1 }}>
    <Row style={{ paddingHorizontal: 10, paddingVertical: 8, width: '100%', maxWidth: 1000, alignSelf: 'center' }}><Pressable accessibilityRole="button" accessibilityLabel="Quitter l’exercice" onPress={() => { tap(); stop(); out.current.size ? setBye(true) : onLeave(); }} style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}><Icon n="close" /></Pressable>
      <View style={{ flex: 1, gap: 5 }}><Row style={{ justifyContent: 'space-between' }}><T v="smallb" numberOfLines={1} style={{ flex: 1 }}>{title}</T><T v="smallb" c={C.soft}>{retry ? `Reprise ${i - n + 1} / ${queue.length - n}` : `Question ${Math.min(n, done + (res ? 0 : 1))} / ${n}`}</T></Row><Bar p={done / n} h={9} label="Avancement" /></View></Row>
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, paddingBottom: 30, width: '100%', maxWidth: wide && support ? 1000 : 640, alignSelf: 'center' }}>
      {retry && <T v="smallb" c={C.coralDeep} style={{ marginBottom: 10 }}>On retente une question ratée</T>}{late && <T v="smallb" c={C.coralDeep} style={{ marginBottom: 10 }}>Question passée tout à l’heure</T>}
      {support ? <View style={{ flexDirection: wide ? 'row' : 'column', gap: 18 }}><View style={wide ? { flex: 1 } : null}>{support}</View><View style={wide ? { flex: 1 } : null}>{body}</View></View> : body}</ScrollView>
    <View style={{ padding: 14, borderTopWidth: 1, borderColor: C.sand }}><View style={{ width: '100%', maxWidth: 604, alignSelf: 'center' }}>{res ? <Btn label={i + 1 >= queue.length ? 'Voir le bilan' : 'Continuer'} kind={res.ok ? 'main' : 'navy'} onPress={next} /> : <Row><Btn kind="light" label="Passer" onPress={skip} style={{ flex: 1 }} /><Btn label="Valider" disabled={!ready} onPress={check} style={{ flex: 2 }} /></Row>}</View></View>
  </View>;
}
const Token = ({ label, onPress, on }: { label: string; onPress?: () => void; on?: boolean }) => <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={!onPress} onPress={() => { tap(); onPress?.(); }} style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 14, backgroundColor: on ? C.navy : C.white, borderWidth: 2, borderColor: on ? C.navy : C.dune, opacity: pressed ? .7 : 1 })}><T v="bold" c={on ? C.white : C.navy}>{label}</T></Pressable>;
