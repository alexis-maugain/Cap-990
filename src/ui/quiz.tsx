import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Attempt, Cause, Doc, Group, Part, Question } from '../types';
import { SKILL_LABEL } from '../content';
import { CAUSE } from '../engine/endurance';
import { estimateMs, hasVoices, play, spoken, stop } from '../services/audio';
import { useApp } from '../store';
import { Bar, Btn, C, Chip, F, Icon, IconBtn, Row, T, tap } from './kit';
import { Scene } from './Scene';

export const ABC = 'ABCD';
/** Consignes en anglais, rédigées pour l'app sur le modèle de l'épreuve. */
export const DIRECTIONS: Record<Part, string> = {
  1: 'Look at the picture. Choose the statement that describes it best.', 2: 'Listen to a question or statement and three responses. Choose the best response.', 3: 'Listen to the conversation, then answer the questions.', 4: 'Listen to the talk, then answer the questions.',
  5: 'Choose the word or phrase that best completes the sentence.', 6: 'Read the text. Choose the best answer for each blank.', 7: 'Read the text, then choose the best answer.',
};
export const DocView = ({ d }: { d: Doc }) => <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 16, gap: 8 }}>
  <T v="small">{d.kind}</T>{d.title && <T v="h3">{d.title}</T>}{d.meta?.map(m => <T key={m} v="small" c={C.navy}>{m}</T>)}
  {d.table && <View style={{ borderTopWidth: 1, borderColor: C.sand }}>{d.table.map((r, i) => <Row key={i} gap={8} style={{ borderBottomWidth: 1, borderColor: C.sand, paddingVertical: 8, alignItems: 'flex-start' }}>{r.map((c, j) => <T key={j} v="small" c={C.navy} style={[{ flex: j === 0 && r.length > 3 ? 1.7 : 1 }, i === 0 && d.kind !== 'Formulaire' ? { fontFamily: F.b } : null]}>{c}</T>)}</Row>)}</View>}
  {d.body?.split('\n\n').map((p, i) => <T key={i} style={{ marginTop: i || d.meta ? 4 : 0 }}>{p}</T>)}</View>;

/** Lecteur : grande touche centrale, reprise de la réplique, trois vitesses. Utilisable d'une main. */
export function Player({ g, auto = true, onEnd, full = true }: { g: Group; auto?: boolean; onEnd?: () => void; full?: boolean }) {
  const { rate, set } = useApp(); const lines = spoken(g.lines ?? [], g.part); const [i, setI] = useState(0), [on, setOn] = useState(false), [plays, setPlays] = useState(0); const alive = useRef(true);
  const total = lines.reduce((t, l) => t + estimateMs(l.t), 0), before = lines.slice(0, i).reduce((t, l) => t + estimateMs(l.t), 0);
  const go = async (from: number, r = rate) => { setOn(true); if (from === 0) setPlays(p => p + 1); const ok = await play(lines, { from, rate: r, onLine: n => alive.current && setI(n), gap: g.part <= 2 ? 700 : 350 }); if (!alive.current || !ok) return; setOn(false); setI(0); onEnd?.(); };
  const halt = () => { stop(); setOn(false); };
  useEffect(() => { alive.current = true; setI(0); setPlays(0); const t = auto ? setTimeout(() => go(0), 500) : undefined; return () => { alive.current = false; clearTimeout(t); stop(); }; }, [g.id]);
  return <View style={{ backgroundColor: C.navy, borderRadius: 24, padding: 16, gap: 12 }}>
    <Row style={{ justifyContent: 'center' }} gap={20}><IconBtn n="back" label="Réécouter depuis le début" c={C.white} bg={C.mid} size={56} onPress={() => go(0)} /><IconBtn n={on ? 'pause' : 'play'} label={on ? 'Pause' : 'Écouter'} c={C.deep} bg={C.coral} size={78} onPress={() => on ? halt() : go(i)} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Vitesse ${rate}, changer`} onPress={() => { const n = rate === 1 ? 1.2 : rate === 1.2 ? .8 : 1; set({ rate: n }); tap(); if (on) go(i, n); }} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.mid, alignItems: 'center', justifyContent: 'center' }}><T v="h3" c={C.white}>{String(rate).replace('.', ',')}×</T></Pressable></Row>
    <Bar p={on || i ? (before + estimateMs(lines[i]?.t ?? '') / 2) / total : 0} bg={C.deep} h={6} label="Avancement de l’audio" />
    {full && <T v="small" c={C.sand} center>{!hasVoices() ? 'Aucune voix anglaise sur cet appareil : installez-en une dans les réglages vocaux.' : plays > 1 ? `${plays} écoutes. À l’examen, il n’y en a qu’une.` : 'Visez la bonne réponse dès la première écoute.'}</T>}</View>;
}
export function Support({ g, player = true, auto = true }: { g: Group; player?: boolean; auto?: boolean }) {
  return <View style={{ gap: 12 }}>{g.scene && <Scene id={g.scene} />}{player && g.lines && <Player g={g} auto={auto} />}{g.graphic && <DocView d={g.graphic} />}{g.docs?.map((d, i) => <DocView key={i} d={d} />)}</View>;
}
/** En Parts 1 et 2, les propositions ne sont pas écrites, comme à l'examen. */
export function Choices({ q, value, onPick, reveal }: { q: Question; value: number | null; onPick?: (i: number) => void; reveal?: boolean }) {
  const hid = q.part <= 2 && !reveal;
  return <View style={{ gap: 9, flexDirection: hid ? 'row' : 'column' }}>{q.choices.map((c, i) => {
    const sel = value === i, good = reveal && i === q.answer, bad = reveal && sel && !good;
    return <Pressable key={i} accessibilityRole="radio" accessibilityState={{ checked: sel, disabled: !onPick }} accessibilityLabel={hid ? `Réponse ${ABC[i]}` : `${ABC[i]}. ${c}`} disabled={!onPick} onPress={() => { tap(); onPick?.(i); }}
      style={({ pressed }) => ({ flex: hid ? 1 : undefined, flexDirection: 'row', alignItems: 'center', justifyContent: hid ? 'center' : 'flex-start', gap: 12, minHeight: hid ? 74 : 54, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, borderWidth: 2, backgroundColor: good ? C.okBg : bad ? C.badBg : sel ? '#E6EBF7' : C.white, borderColor: good ? C.ok : bad ? C.bad : sel ? C.navy : C.sand, opacity: pressed ? .8 : 1 })}>
      <View style={{ width: hid ? 44 : 34, height: hid ? 44 : 34, borderRadius: 22, borderWidth: 2, borderColor: good ? C.ok : bad ? C.bad : sel ? C.navy : C.dune, backgroundColor: good ? C.ok : bad ? C.bad : sel ? C.navy : 'transparent', alignItems: 'center', justifyContent: 'center' }}><T v="h3" c={good || bad || sel ? C.white : C.mid}>{ABC[i]}</T></View>{!hid && <T v={sel || good ? 'bold' : 'body'} style={{ flex: 1 }}>{c}</T>}{good && <Icon n="check" c={C.ok} s={20} />}{bad && <Icon n="close" c={C.bad} s={20} />}</Pressable>; })}</View>;
}
export function Correction({ q, g, a, onSimilar, showStem = true }: { q: Question; g: Group; a?: Attempt; onSimilar?: () => void; showStem?: boolean }) {
  const setCause = useApp(s => s.setCause); const [cause, setC] = useState<Cause | undefined>(a?.cause); const ok = a?.ok; const [all, setAll] = useState(!ok);
  return <View style={{ gap: 12 }}>
    <Row gap={10}><View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: ok ? C.ok : C.bad, alignItems: 'center', justifyContent: 'center' }}><Icon n={ok ? 'check' : 'close'} c={C.white} s={18} /></View><T v="h2" c={ok ? C.ok : C.bad} style={{ flex: 1 }}>{ok ? 'Bonne réponse' : a?.choice == null ? 'Question passée' : 'Pas cette fois'}</T></Row>
    {showStem && q.part !== 1 && <T v="bold">{q.stem}</T>}<Choices q={q} value={a?.choice ?? null} reveal />
    <View style={{ backgroundColor: C.okBg, borderRadius: 18, padding: 16, gap: 4 }}><T v="h3" c={C.ok}>Pourquoi {ABC[q.answer]}</T><T>{q.why}</T></View>
    {all ? <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 16, gap: 10 }}><T v="h3">Pourquoi pas les autres</T>{q.choices.map((_, i) => i === q.answer ? null : <Row key={i} gap={10} style={{ alignItems: 'flex-start' }}><T v="h3" c={C.bad}>{ABC[i]}</T><T style={{ flex: 1 }}>{q.wrong[i]}</T></Row>)}</View> : <Btn kind="light" label="Voir pourquoi les autres sont fausses" onPress={() => setAll(true)} />}
    <View style={{ backgroundColor: C.sand, borderRadius: 18, padding: 16, gap: 6 }}><T v="small" c={C.navy}>Compétence testée : {SKILL_LABEL[q.skill]}</T><T v="h3">Reconnaître le piège</T><T>{q.tip}</T>{q.mnemo && <><T v="h3" style={{ marginTop: 6 }}>Pour s’en souvenir</T><T v="bold">{q.mnemo}</T></>}</View>
    {a && !ok && cause && <View style={{ gap: 8 }}><T v="smallb">Cause probable : {CAUSE[cause].label.toLowerCase()}</T><T v="small">{CAUSE[cause].advice} Corrigez si le coach se trompe :</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{(Object.keys(CAUSE) as Cause[]).map(k => <Chip key={k} label={CAUSE[k].label} on={cause === k} onPress={() => { setC(k); setCause(a.q, a.at, k); }} />)}</View></View>}
    {onSimilar && <Btn kind="light" label="M’entraîner sur une question similaire" onPress={onSimilar} />}</View>;
}
const NAME: Record<string, string> = { us: 'américain', gb: 'britannique', ca: 'canadien', au: 'australien' };
export const Transcript = ({ g }: { g: Group }) => g.lines ? <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 16, gap: 8 }}><T v="h3">Transcription</T><T v="small">Accent {[...new Set(g.lines.map(l => NAME[l.v.slice(0, 2)]))].join(' et ')}</T>{spoken(g.lines, g.part).map((l, i, all) => <Row key={i} gap={10} style={{ alignItems: 'flex-start' }}><View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: l.v === all[0].v ? C.coral : C.mid }} /><T style={{ flex: 1 }}>{l.t}</T></Row>)}</View> : null;
