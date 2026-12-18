import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { evolution, PALETTES, type Wear } from '../content/evolutions';
import { evolutionOf } from '../engine/points';
import { estimate } from '../engine/score';
import { useApp } from '../store';
import { PARTS } from '../types';
import { BACK, FRONT, Star } from './accessories';
import { calm, ND } from './kit';

export type Mood = 'calme' | 'joie' | 'fier' | 'focus' | 'oups' | 'dort';
/** Robes gagnées par des succès. « origine » garde les couleurs de l'évolution en cours. */
export const SKINS: Record<string, { name: string; shell: string; fill: string; line: string; body: string; dark: string }> = {
  origine: { name: 'Origine', shell: '#FBF3E4', fill: '#EC6A45', line: '#7C2F1B', body: '#F6C9A0', dark: '#DE9C6C' },
  corail: { name: 'Corail', shell: '#FFE3DC', fill: '#D9365B', line: '#701A36', body: '#FFC3B8', dark: '#E98B86' },
  minuit: { name: 'Minuit', shell: '#CBD5F2', fill: '#3F5BC4', line: '#141F52', body: '#AEBCE8', dark: '#7F92CE' },
  ecume: { name: 'Écume', shell: '#EFFBF7', fill: '#36A897', line: '#12514C', body: '#BFE8DC', dark: '#83C6B6' },
  nacre: { name: 'Nacre', shell: '#FFFFFF', fill: '#B79BE0', line: '#54407C', body: '#F1DDF0', dark: '#CDAFD4' },
  abysse: { name: 'Abysse', shell: '#33406E', fill: '#F2C14E', line: '#0A1130', body: '#7C8CC0', dark: '#55669E' },
};
const TAU = Math.PI * 2, CX = 92, CY = 88, END = 1.5, RAT = 3, B = Math.log(RAT) / TAU;
const rad = (t: number, R: number) => R * Math.exp(-B * t); // t = angle parcouru depuis l'ouverture
const pt = (t: number, r: number) => { const a = END + t; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
const arc = (t0: number, t1: number, f: (t: number) => number) => Array.from({ length: 15 }, (_, i) => { const t = t0 + (t1 - t0) * i / 14; return pt(t, f(t)).map(n => n.toFixed(1)).join(' '); });
/** Coquille : 7 chambres = les 7 parties du TOEIC. Chacune se remplit avec la maîtrise réelle. */
const chamber = (i: number, R: number, k = 1) => { const t0 = i * TAU / 7, t1 = (i + 1) * TAU / 7; const outer = (t: number) => rad(t, R), inner = (t: number) => rad(t + TAU, R); return 'M' + [...arc(t0, t1, t => inner(t) + (outer(t) - inner(t)) * k), ...arc(t1, t0, inner)].join('L') + 'Z'; };

/** evo : numéro d'évolution (0 = 500 points). Forme, taille et couleurs viennent de content/evolutions.ts. */
export function NiloArt({ evo = 0, mood = 'calme', skin = 'origine', wear = {}, fill = [], size = 180, blink = false }: { evo?: number; mood?: Mood; skin?: string; wear?: Wear; fill?: number[]; size?: number; blink?: boolean }) {
  const E = evolution(evo), stage = E.shape, s = skin !== 'origine' && SKINS[skin] ? SKINS[skin] : PALETTES[E.palette]; const R = [50, 62, 70, 72, 74][stage - 1];
  const geo = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ full: chamber(i, R), part: chamber(i, R, Math.max(0, Math.min(1, fill[6 - i] ?? 0))) })), [R, fill.join()]);
  const spiral = useMemo(() => 'M' + Array.from({ length: 70 }, (_, i) => { const t = i / 69 * TAU * 2.6; return pt(t, rad(t, R)).map(n => n.toFixed(1)).join(' '); }).join('L'), [R]);
  const hx = 118, hy = CY + R * .7, k = stage === 1 ? 1.12 : 1; const n = [2, 4, 5, 6, 7][stage - 1]; const shut = blink || mood === 'dort', happy = mood === 'joie' || mood === 'fier';
  return <Svg width={size} height={size} viewBox="-20 -16 240 240" accessibilityLabel={`Nilo, ${E.name}`}><G transform={`translate(100 104) scale(${E.scale}) translate(-100 -104)`}>
    {wear.aura && BACK[wear.aura]?.(s)}
    {stage >= 4 && [1.2, 1.9, 2.6, 3.3, 4].map(t => { const r = rad(t, R), [x, y] = pt(t, r - 2), [u, v] = pt(t + .05, r + (stage === 5 ? 16 : 12)), [p, q] = pt(t + .26, r - 3); return <Path key={t} d={`M${x} ${y}L${u} ${v}L${p} ${q}Z`} fill={s.fill} stroke={s.line} strokeWidth={3} strokeLinejoin="round" />; })}
    <G transform={`translate(${hx} ${hy}) scale(${k})`}>
      {Array.from({ length: n }, (_, i) => { const y = -8 + i * (30 / Math.max(1, n - 1)), l = 24 + (i % 2) * 9 + stage * 2, up = happy ? -16 : mood === 'oups' ? 10 : i % 2 ? 7 : -5; return <Path key={i} d={`M18 ${y}Q${18 + l * .6} ${y + 2} ${22 + l} ${y + up}`} stroke={i % 2 ? s.dark : s.body} strokeWidth={stage === 1 ? 9 : 8} strokeLinecap="round" fill="none" />; })}
      <Path d="M-34 -26C-8 -42 26 -34 32 -8C36 12 22 30 -2 30C-20 30 -34 18 -36 2Z" fill={s.body} stroke={s.line} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d="M-33 -25C-10 -41 20 -35 29 -15C12 -22 -12 -20 -35 -6Z" fill={s.dark} />
      {shut ? <Path d="M2 -3Q11 5 20 -3" stroke={s.line} strokeWidth={4} strokeLinecap="round" fill="none" /> : mood === 'joie' ? <Path d="M2 1Q11 -11 20 1" stroke={s.line} strokeWidth={4.5} strokeLinecap="round" fill="none" /> :
        <G><Circle cx={11} cy={-2} r={11} fill="#fff" stroke={s.line} strokeWidth={3} /><Circle cx={mood === 'focus' ? 15 : 13} cy={mood === 'oups' ? 1 : -2} r={5.5} fill="#0E1A3C" />{mood === 'fier' ? <Star x={13} y={-2} r={6} fill="#F2C14E" line="#F2C14E" /> : <Circle cx={15} cy={-4.5} r={2} fill="#fff" />}</G>}
      {mood === 'focus' && <Path d="M1 -17L21 -13" stroke={s.line} strokeWidth={4} strokeLinecap="round" />}
      <Path d={happy ? 'M6 14Q15 26 23 12Z' : mood === 'oups' ? 'M9 20Q15 14 21 19' : 'M9 15Q15 20 22 14'} stroke={s.line} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill={happy ? s.line : 'none'} />
      <Ellipse cx={-6} cy={12} rx={6} ry={4} fill={s.fill} opacity={.45} />
    </G>
    <Circle cx={CX} cy={CY} r={rad(TAU, R) + 1} fill={s.shell} />
    {geo.map((g, i) => <Path key={i} d={g.full} fill={s.shell} />)}
    {geo.map((g, i) => <Path key={'p' + i} d={g.part} fill={s.fill} />)}
    {geo.map((g, i) => <Path key={'l' + i} d={g.full} fill="none" stroke={s.line} strokeWidth={2} strokeLinejoin="round" />)}
    <Path d={spiral} fill="none" stroke={s.line} strokeWidth={4} strokeLinecap="round" />
    {stage >= 3 && <Path d={'M' + arc(.35, 3.2, t => rad(t, R) * .9).join('L')} stroke="#fff" strokeOpacity={.55} strokeWidth={5} strokeLinecap="round" fill="none" />}
    {Array.from({ length: Math.min(7, E.stars) }, (_, i) => { const [x, y] = pt(.5 + i * .75, rad(.5 + i * .75, R) * .78); return <Star key={i} x={x} y={y} r={7} line={s.line} />; })}
    <G transform={`translate(${hx} ${hy}) scale(${k})`}>{(['neck', 'eyes', 'hat', 'hand'] as const).map(slot => { const id = wear[slot]; return id && FRONT[id] ? <G key={slot}>{FRONT[id](s)}</G> : null; })}</G>
  </G></Svg>;
}
/** Nilo vivant : flotte, cligne des yeux, bondit de joie. */
export function Nilo({ party = 0, ...p }: React.ComponentProps<typeof NiloArt> & { party?: number }) {
  const bob = useRef(new Animated.Value(0)).current, hop = useRef(new Animated.Value(0)).current; const [blink, setBlink] = useState(false);
  useEffect(() => { if (calm()) return; const l = Animated.loop(Animated.sequence([1, 0].map(v => Animated.timing(bob, { toValue: v, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: ND })))); l.start(); let t: ReturnType<typeof setTimeout>; const i = setInterval(() => { setBlink(true); t = setTimeout(() => setBlink(false), 140); }, 3700); return () => { l.stop(); clearInterval(i); clearTimeout(t); }; }, []);
  useEffect(() => { if (!party || calm()) return; hop.setValue(0); Animated.sequence([Animated.spring(hop, { toValue: 1, friction: 3, useNativeDriver: ND }), Animated.timing(hop, { toValue: 0, duration: 260, useNativeDriver: ND })]).start(); }, [party]);
  return <Animated.View style={{ transform: [{ translateY: Animated.add(bob.interpolate({ inputRange: [0, 1], outputRange: [0, -9] }), hop.interpolate({ inputRange: [0, 1], outputRange: [0, -26] })) as any }, { rotate: hop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-14deg'] }) }] }}><NiloArt {...p} blink={blink} /></Animated.View>;
}
/** Le Nilo de l'élève : évolution, tenue, robe et chambres remplies viennent toujours de ses données. */
export function MyNilo(p: { size?: number; mood?: Mood; party?: number }) {
  const points = useApp(a => a.points), wear = useApp(a => a.wear), skin = useApp(a => a.skin), attempts = useApp(a => a.attempts), known = useApp(a => a.known);
  const fill = useMemo(() => { const e = estimate(attempts, known); return PARTS.map(x => e.parts[x].n >= 3 ? e.parts[x].p : 0); }, [attempts, known]);
  return <Nilo {...p} evo={evolutionOf(points)} wear={wear} skin={skin} fill={fill} />;
}
/** Bulles qui montent lors des réussites importantes. */
export function Bubbles({ n = 16, h = 420 }: { n?: number; h?: number }) {
  const a = useRef(Array.from({ length: n }, () => new Animated.Value(0))).current;
  useEffect(() => { if (calm()) return; Animated.stagger(70, a.map((v, i) => Animated.timing(v, { toValue: 1, duration: 1700 + (i % 5) * 260, easing: Easing.out(Easing.quad), useNativeDriver: ND }))).start(); }, []);
  if (calm()) return null;
  return <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: h, pointerEvents: 'none' }}>{a.map((v, i) => { const s = 8 + (i * 7) % 20; return <Animated.View key={i} style={{ position: 'absolute', bottom: 0, left: `${(i * 37 + 6) % 94}%`, width: s, height: s, borderRadius: s, borderWidth: 2.5, borderColor: i % 3 ? '#FFFFFF' : '#EC6A45', opacity: v.interpolate({ inputRange: [0, .1, .8, 1], outputRange: [0, .9, .7, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -h] }) }] }} />; })}</View>;
}
