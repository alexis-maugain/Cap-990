import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BADGES, challenges, levelOf, streak, strictRun, videosUnderstood, wordsLearned } from '../engine/game';
import { POINTS } from '../engine/points';
import { ACCESSORIES } from '../content/evolutions';
import { ctxOf, useApp, weakPart } from '../store';
import { Bar, C, Card, Cols, Grid, Icon, Row, Screen, T, Top } from '../ui/kit';
import { SKINS } from '../ui/Nilo';
import { ChallengeRow, Gift } from './Home';
import type { Routes } from './nav';

export const Badges = () => { const app = useApp(), c = ctxOf(app); const list = BADGES.map(b => ({ b, on: app.badges.includes(b.id), p: Math.min(1, b.pct(c)) })).sort((x, y) => Number(y.on) - Number(x.on) || y.p - x.p);
  return <Grid min={280}>{list.map(({ b, on, p }) => { const acc = ACCESSORIES.find(a => a.badge === b.id); return <Card key={b.id} style={{ padding: 14, flex: 1 }}><Row style={{ alignItems: 'flex-start' }}><View style={{ width: 46, height: 46, borderRadius: 15, transform: [{ rotate: on ? '-6deg' : '0deg' }], backgroundColor: on ? C.coral : C.shell, alignItems: 'center', justifyContent: 'center' }}><Icon n={on ? 'trophy' : 'lock'} c={on ? C.deep : C.mist} s={22} /></View><View style={{ flex: 1, gap: 4 }}><T v="h3">{b.name}</T><T v="small">{b.desc}{b.skin ? `. Robe ${SKINS[b.skin].name}` : ''}{acc ? `. ${acc.name} pour Nilo` : ''}</T>{on ? <T v="smallb" c={C.ok}>Obtenu</T> : <Bar p={p} h={6} c={C.mid} label={b.name} />}</View></Row></Card>; })}</Grid>; };
export default function Rewards({ navigation }: NativeStackScreenProps<Routes, 'Rewards'>) {
  const app = useApp(), c = ctxOf(app), ch = challenges(c, weakPart(app)), lv = levelOf(app.xp); const S = ({ n, l }: { n: number; l: string }) => <View style={{ flexGrow: 1, flexBasis: 100 }}><T v="num">{n}</T><T v="small">{l}</T></View>;
  return <View style={{ flex: 1, backgroundColor: C.shell }}><Screen wide><Top wide title="Récompenses" onClose={() => navigation.goBack()} />
    <Cols left={<><Gift /><Card style={{ gap: 12 }}><T v="h2">Objectifs du jour</T>{ch.day.map(x => <ChallengeRow key={x.id} x={x} reward={POINTS.day} />)}</Card>
      <Card style={{ gap: 12 }}><T v="h2">Votre élan</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}><S n={streak(app.sessions)} l="jours de série" /><S n={strictRun(app.sessions)} l="record de jours consécutifs" /><S n={app.run} l="bonnes réponses d’affilée" /><S n={wordsLearned(app.cards)} l="mots appris" /><S n={videosUnderstood(app.videos)} l="vidéos comprises" /></View><T v="small">La série tolère deux jours de repos d’affilée.</T></Card></>}
      right={<><Card style={{ gap: 12 }}><T v="h2">Défis de la semaine</T>{ch.week.map(x => <ChallengeRow key={x.id} x={x} reward={POINTS.week} />)}</Card>
        <Card style={{ gap: 8 }}><Row style={{ justifyContent: 'space-between' }}><T v="h2">Niveau {lv.level}</T><T v="small">{lv.into} / {lv.need} XP</T></Row><Bar p={lv.into / lv.need} label="Niveau" /></Card></>} />
    <T v="h2" style={{ marginTop: 6 }}>Succès, {app.badges.length} sur {BADGES.length}</T><T v="small">Chaque succès rapporte {POINTS.badge} points.</T><Badges />
    <Card style={{ gap: 6 }}><T v="h3">Comment gagner des points</T><T>Bonne réponse : 1. Ancienne erreur corrigée : 1 de plus. Toutes les 5 bonnes réponses d’affilée : 3 de plus.</T><T>Leçon réussie à 60 % : 10, puis 5 par étoile. Vidéo comprise : 10. Examen blanc complet : jusqu’à 40, plus vos bonnes réponses.</T><T>Une erreur ne retire jamais de points. Une question déjà réussie dans la journée n’en rapporte plus.</T></Card></Screen></View>;
}
