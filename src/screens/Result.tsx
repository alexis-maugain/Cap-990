import React, { useState } from 'react';
import { View } from 'react-native';
import type { SessionLog, Word } from '../types';
import { levelOf, BADGES } from '../engine/game';
import { starsOf, toNext } from '../engine/points';
import { evolution } from '../content/evolutions';
import { NOTION } from '../content/basics';
import { useApp } from '../store';
import { syncSoon } from '../services/cloud';
import { reschedule } from '../services/notify';
import { Bar, Btn, C, Card, Cols, Icon, Row, Screen, Stars, T } from '../ui/kit';
import { Bubbles, MyNilo } from '../ui/Nilo';
import { Outcome, rightAnswer } from '../ui/exercise';
import type { News } from './nav';

export type Start = { at: number; points: number; xp: number };
export const begin = (): Start => { const a = useApp.getState(); return { at: Date.now(), points: a.points, xp: a.xp }; };
/** Fin d'activité : une ligne d'historique, puis les succès et les défis. Renvoie tout ce qui a été gagné. */
export function wrapUp(s: Start, o: { title: string; mode: SessionLog['mode']; ref?: string; n: number; ok: number }) {
  const st = useApp.getState(), at = Date.now(), minutes = Math.round((at - s.at) / 6e3) / 10;
  st.log({ id: 'a' + at, at, minutes: Math.min(60, minutes), n: o.n, ok: o.ok, avgMs: o.n ? (at - s.at) / o.n : 0, title: o.title, early: null, late: null, xp: st.xp - s.xp, mode: o.mode, target: 0, points: st.points - s.points, ref: o.ref });
  const news = useApp.getState().settle(), d = useApp.getState(); syncSoon(); reschedule(d).catch(() => {});
  return { news, points: d.points - s.points, xp: d.xp - s.xp, levelUp: levelOf(d.xp).level > levelOf(s.xp).level };
}
export type Gain = ReturnType<typeof wrapUp>;
export function Gains({ g }: { g: Gain }) {
  const points = useApp(a => a.points), n = toNext(points);
  return <Card style={{ gap: 10 }}><Row style={{ justifyContent: 'space-between' }}><T v="h2">{g.points ? `+${g.points} point${g.points > 1 ? 's' : ''}` : `+${g.xp} XP`}</T>{(g.points > 0 || g.levelUp) && <T v="smallb" c={C.soft}>{[g.points > 0 && `+${g.xp} XP`, g.levelUp && 'niveau supérieur !'].filter(Boolean).join(', ')}</T>}</Row>
    <Bar p={n.pct} label="Prochaine évolution" /><T v="small">{points} points. Encore {n.left} avant « {evolution(n.evolution + 1).name} ».</T><NewsLines news={g.news} /></Card>;
}
export const NewsLines = ({ news }: { news: News }) => <>{news.badges.map(b => <Row key={b} gap={10}><Icon n="trophy" c={C.coralDeep} s={20} /><T v="bold" style={{ flex: 1 }}>Succès « {BADGES.find(x => x.id === b)?.name} »</T></Row>)}{news.challenges.map(x => <Row key={x} gap={10}><Icon n="target" c={C.ok} s={20} /><T v="bold" style={{ flex: 1 }}>Défi réussi : {x}</T></Row>)}</>;

/** Bilan commun aux leçons, aux révisions et aux quiz vidéo. */
export function ResultView({ title, res, gain, words = [], redo = [], again, primary, video, onHome }: { title: string; res: Outcome[]; gain: Gain; words?: Word[]; redo?: string[]; again: () => void; primary?: { label: string; go: () => void }; video?: boolean; onHome: () => void }) {
  const ok = res.filter(r => r.ok).length, n = res.length, p = n ? ok / n : 0, blank = res.filter(r => r.given == null).length; const [all, setAll] = useState(false);
  const bad = res.filter(r => !r.ok), shown = all ? res : bad; const topics = [...new Set(bad.map(r => r.e.topic))].filter(t => NOTION[t]);
  return <Screen wide pad={false} footer={<Row>{primary && <Btn label={primary.label} onPress={primary.go} style={{ flex: 1.6 }} />}<Btn kind={primary ? 'light' : 'main'} label="Accueil" onPress={onHome} style={{ flex: 1 }} /></Row>}>
    <View style={{ backgroundColor: C.navy, padding: 22, alignItems: 'center', gap: 6, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden' }}>{p >= .8 && <Bubbles h={360} />}
      <MyNilo size={170} party={1} mood={p >= .9 ? 'fier' : p >= .6 ? 'joie' : 'calme'} /><T c={C.sand} v="smallb" center>{title}</T><T v="hero" accessibilityLabel={`${Math.round(p * 100)} pour cent`}>{Math.round(p * 100)} %</T><T c={C.white} v="h3">{video ? 'de compréhension' : `${ok} bonne${ok > 1 ? 's' : ''} réponse${ok > 1 ? 's' : ''} sur ${n}`}</T>{video && <T c={C.sand}>{ok} bonne{ok > 1 ? 's' : ''} réponse{ok > 1 ? 's' : ''} sur {n}</T>}
      <Stars n={starsOf(p)} s={30} /><T c={C.sand} center>{p >= .9 ? 'Excellent. C’est solide.' : p >= .8 ? 'Très bien, c’est acquis à ce niveau.' : p >= .6 ? 'Bon début. Visez 80 % pour valider.' : 'Ces erreurs sont utiles : elles reviendront au bon moment.'}</T></View>
    <View style={{ padding: 18 }}><Cols left={<><Gains g={gain} />
      {topics.length > 0 && <Card style={{ gap: 6 }}><T v="h3">À revoir</T>{topics.map(t => <T key={t}>{NOTION[t].title}</T>)}<T v="small">La date de révision est déjà fixée, selon votre score.</T></Card>}
      {words.length > 0 && <Card style={{ gap: 8 }}><T v="h3">{video ? 'Vocabulaire clé' : 'Les mots de la leçon'}</T>{words.map(w => <Row key={w.id} style={{ alignItems: 'flex-start' }}><T v="bold" style={{ flex: 1 }}>{w.en}</T><View style={{ flex: 1.2 }}><T>{w.fr}</T>{redo.includes(w.id) && <T v="smallb" c={C.coralDeep}>À revoir</T>}</View></Row>)}<T v="small">Ces mots sont maintenant dans vos fiches.</T></Card>}
      <Btn kind="light" label="Recommencer" onPress={again} /></>}
      right={<><Row style={{ justifyContent: 'space-between' }}><T v="h2" style={{ flex: 1 }}>{all ? 'Toutes les réponses' : bad.length ? `${bad.length} réponse${bad.length > 1 ? 's' : ''} à revoir` : 'Aucune erreur'}</T><Btn kind="ghost" label={all ? 'Erreurs seules' : 'Tout voir'} onPress={() => setAll(!all)} compact /></Row>
        {blank > 0 && <T v="small">{blank} question{blank > 1 ? 's' : ''} sans réponse.</T>}
        {shown.map(r => <Card key={r.e.id} style={{ gap: 6, borderLeftWidth: 6, borderLeftColor: r.ok ? C.ok : C.bad }}>{(r.e.text || r.e.lines) && <T v="bold">{r.e.text ?? r.e.lines!.map(l => l.t).join(' ')}</T>}{r.e.type === 'order' && <T v="small">Phrase à remettre dans l’ordre</T>}
          {!r.ok && <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon n="close" c={C.bad} s={18} /><T c={C.bad} style={{ flex: 1 }}>{r.given ?? 'Sans réponse'}</T></Row>}<Row gap={8} style={{ alignItems: 'flex-start' }}><Icon n="check" c={C.ok} s={18} /><T c={C.ok} v="bold" style={{ flex: 1 }}>{rightAnswer(r.e)}</T></Row>{!!r.why && r.why !== r.e.why && <T v="small" c={C.navy}>{r.why}</T>}<T v="small" c={C.navy}>{r.e.why}</T></Card>)}</>} /></View></Screen>;
}
