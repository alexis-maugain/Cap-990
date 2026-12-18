import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextProps, useWindowDimensions, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

export const C = { deep: '#0E1A3C', navy: '#182B5B', mid: '#3D5590', mist: '#8E9BBB', shell: '#F5EEE1', sand: '#E8DBC3', dune: '#CDBB9A', white: '#FFFFFF', coral: '#EC6A45', coralDeep: '#B9421F', ok: '#1F7A5A', okBg: '#E1F0E6', bad: '#B3362B', badBg: '#FBE6DF', soft: '#5A6686' };
export const F = { d: 'Gabarito_800ExtraBold', dm: 'Gabarito_600SemiBold', r: 'Figtree_400Regular', m: 'Figtree_600SemiBold', b: 'Figtree_700Bold' };
const V = StyleSheet.create({
  hero: { fontFamily: F.d, fontSize: 60, lineHeight: 62, color: C.white }, h1: { fontFamily: F.d, fontSize: 30, lineHeight: 34, color: C.navy }, h2: { fontFamily: F.d, fontSize: 21, lineHeight: 26, color: C.navy },
  h3: { fontFamily: F.dm, fontSize: 17, lineHeight: 22, color: C.navy }, body: { fontFamily: F.r, fontSize: 16, lineHeight: 24, color: C.navy }, bold: { fontFamily: F.b, fontSize: 16, lineHeight: 24, color: C.navy },
  small: { fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.soft }, smallb: { fontFamily: F.m, fontSize: 14, lineHeight: 20, color: C.navy }, num: { fontFamily: F.d, fontSize: 26, lineHeight: 30, color: C.navy },
});
export type Variant = keyof typeof V;
/** Espaces insécables de la typographie française. */
const fr = (x: React.ReactNode): React.ReactNode => typeof x === 'string' ? x.replace(/ ([»:;!?%×])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : Array.isArray(x) && x.every(y => typeof y !== 'object' || y == null) ? fr(x.filter(y => y != null && typeof y !== 'boolean').join('')) : x;
export const T = ({ v = 'body', c, center, style, children, ...p }: TextProps & { v?: Variant; c?: string; center?: boolean }) => <Text maxFontSizeMultiplier={1.5} {...p} style={[V[v], c ? { color: c } : null, center ? { textAlign: 'center' } : null, style]}>{fr(children)}</Text>;

export const tap = (k: 'light' | 'ok' | 'bad' = 'light') => { if (Platform.OS === 'web') return; (k === 'light' ? Haptics.selectionAsync() : Haptics.notificationAsync(k === 'ok' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning)).catch(() => {}); };
let reduced = false; AccessibilityInfo.isReduceMotionEnabled?.().then(x => { reduced = x; }).catch(() => {}); export const calm = () => reduced;
const ND = Platform.OS !== 'web';

/** Bouton « touche de jeu » : il s'enfonce vraiment. */
export function Btn({ label, onPress, kind = 'main', icon, disabled, big, compact, style }: { compact?: boolean; label: string; onPress: () => void; kind?: 'main' | 'navy' | 'light' | 'ghost'; icon?: IconName; disabled?: boolean; big?: boolean; style?: StyleProp<ViewStyle> }) {
  const [bg, edge, fg] = { main: [C.coral, C.coralDeep, C.deep], navy: [C.navy, C.deep, C.white], light: [C.white, C.dune, C.navy], ghost: ['transparent', 'transparent', C.navy] }[kind];
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [{ opacity: disabled ? .45 : 1, paddingBottom: 5, transform: [{ translateY: pressed ? 3 : 0 }] }, style]}>
    {({ pressed }) => <View style={{ backgroundColor: edge, borderRadius: 18, paddingBottom: pressed ? 2 : kind === 'ghost' ? 0 : 5 }}><View style={{ backgroundColor: bg, borderRadius: 18, minHeight: big ? 62 : 50, paddingHorizontal: compact ? 4 : 18, paddingVertical: 8, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderWidth: kind === 'light' ? 1 : 0, borderColor: C.sand }}>
      {icon && <Icon n={icon} c={fg} s={big ? 24 : 20} />}<T v={big ? 'h2' : compact ? 'smallb' : 'h3'} c={fg} center style={{ flexShrink: 1 }}>{label}</T></View></View>}
  </Pressable>;
}
export const Card = ({ children, style, onPress, label }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) => {
  const s: ViewStyle = { backgroundColor: C.white, borderRadius: 22, padding: 18 };
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [s, { transform: [{ scale: pressed ? .985 : 1 }] }, style]}>{children}</Pressable> : <View style={[s, style]}>{children}</View>;
};
export function Bar({ p, c = C.coral, bg = C.sand, h = 10, label }: { p: number; c?: string; bg?: string; h?: number; label?: string }) {
  const a = useRef(new Animated.Value(0)).current; const v = Math.max(0, Math.min(1, p || 0));
  useEffect(() => { reduced ? a.setValue(v) : Animated.spring(a, { toValue: v, useNativeDriver: false, friction: 9 }).start(); }, [v]);
  return <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }} style={{ height: h, borderRadius: h, backgroundColor: bg, overflow: 'hidden' }}><Animated.View style={{ height: h, borderRadius: h, backgroundColor: c, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }} /></View>;
}
export const Row = ({ children, style, gap = 12 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
export const Chip = ({ label, on, onPress, dark }: { label: string; on?: boolean; onPress?: () => void; dark?: boolean }) => <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} onPress={onPress ? () => { tap(); onPress(); } : undefined} disabled={!onPress} style={{ minHeight: onPress ? 44 : 30, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, backgroundColor: on ? C.navy : dark ? C.mid : C.sand }}><T v="smallb" c={on || dark ? C.white : C.navy}>{label}</T></Pressable>;
/** Grand écran : barre latérale et mise en page sur deux colonnes. */
export const useWide = () => useWindowDimensions().width >= 900;
/** Deux colonnes sur grand écran, une seule sur téléphone. */
export function Cols({ left, right, ratio = [1, 1] }: { left: React.ReactNode; right: React.ReactNode; ratio?: [number, number] }) {
  const wide = useWide(); return <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 20 : 14, alignItems: wide ? 'flex-start' : 'stretch' }}><View style={[{ gap: 14 }, wide ? { flex: ratio[0], minWidth: 0 } : null]}>{left}</View><View style={[{ gap: 14 }, wide ? { flex: ratio[1], minWidth: 0 } : null]}>{right}</View></View>;
}
/** Cartes qui se rangent seules en une, deux ou trois colonnes. */
export const Grid = ({ children, min = 280, gap = 12 }: { children: React.ReactNode; min?: number; gap?: number }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>{React.Children.map(children, c => c ? <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: min, minWidth: 0, maxWidth: '100%' }}>{c}</View> : null)}</View>;
export function Screen({ children, title, sub, pad = true, footer, bg = C.shell, wide }: { wide?: boolean; children: React.ReactNode; title?: string; sub?: string; pad?: boolean; footer?: React.ReactNode; bg?: string }) {
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: bg }}><ScrollView contentContainerStyle={{ padding: pad ? 18 : 0, paddingBottom: 36, gap: 14, width: '100%', maxWidth: wide ? 1080 : 640, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
    {title && <View style={{ gap: 4, marginTop: 6, marginBottom: 4 }}><T v="h1" accessibilityRole="header">{title}</T>{sub && <T c={C.soft}>{sub}</T>}</View>}{children}</ScrollView>
    {footer && <View style={{ padding: 14, paddingBottom: 18, backgroundColor: bg, borderTopWidth: 1, borderColor: C.sand, width: '100%', maxWidth: 640, alignSelf: 'center' }}>{footer}</View>}</SafeAreaView>;
}
export const Top = ({ title, onClose, right, c = C.navy, wide }: { wide?: boolean; title: string; c?: string; onClose: () => void; right?: React.ReactNode }) => <Row style={{ paddingHorizontal: 10, paddingVertical: 6, width: '100%', maxWidth: wide ? 1080 : 640, alignSelf: 'center' }}><IconBtn n="close" label="Fermer" c={c} onPress={onClose} /><T v="h3" c={c} numberOfLines={1} style={{ flex: 1 }}>{title}</T>{right}</Row>;
export const IconBtn = ({ n, label, onPress, c = C.navy, bg, size = 48 }: { n: IconName; label: string; onPress: () => void; c?: string; bg?: string; size?: number }) => <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg ?? 'transparent', opacity: pressed ? .6 : 1 })}><Icon n={n} c={c} s={size * .48} /></Pressable>;

const P = {
  home: 'M3 11.5 12 4l9 7.5M6 10v9h12v-9', train: 'M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1z', memo: 'M7 7h13v12H7zM4 16V4h12', exam: 'M12 8v5l3 2M9 2h6M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16', chart: 'M4 20V11M10 20V4M16 20v-6M22 20H2',
  book: 'M12 6.5C9.5 4.6 6.5 4.2 3 4.6V18c3.5-.4 6.5 0 9 2 2.5-2 5.5-2.4 9-2V4.6c-3.5-.4-6.5 0-9 1.9zM12 6.5V20', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M12 12v.01', tv: 'M3 7h18v12H3zM8 3l4 4 4-4M10.5 10.5v5l4-2.5z',
  star: 'M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.8l6-.8z', gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 5.5 8 4s3.5 0 4 3c.5-3 3-4.5 4-3s-1 3-4 3', trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v4M8 20h8', flame: 'M12 3c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5 .6 2.5 1.5 3C11 9 10.5 6 12 3', ear: 'M7 10a5 5 0 0 1 10 0c0 4-4 4-4 7.5A2.5 2.5 0 0 1 8.5 19M10 10.5a2 2 0 0 1 4 0c0 1.5-1.5 2-2 3', out: 'M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9',
  close: 'M6 6l12 12M18 6 6 18', play: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', back: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4', gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6', next: 'M9 5l7 7-7 7', check: 'M5 13l4 4L19 7', flag: 'M6 21V4h11l-2 4 2 4H6', lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', chat: 'M4 5h16v11H10l-4 4v-4H4z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
};
export type IconName = keyof typeof P;
export const Icon = ({ n, c = C.navy, s = 24, fill }: { fill?: boolean; n: IconName; c?: string; s?: number }) => <Svg width={s} height={s} viewBox="0 0 24 24"><Path d={P[n]} stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill={n === 'play' || fill ? c : 'none'} /></Svg>;
export const fmt = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const useTick = (on: boolean, ms = 1000) => { const [, set] = useState(0); useEffect(() => { if (!on) return; const i = setInterval(() => set(x => x + 1), ms); return () => clearInterval(i); }, [on, ms]); };
export { ND };
export const Stars = ({ n, s = 18, c = C.coral }: { n: number; s?: number; c?: string }) => <View accessibilityLabel={`${n} étoile${n > 1 ? 's' : ''} sur 3`} style={{ flexDirection: 'row', gap: 2 }}>{[1, 2, 3].map(i => <Icon key={i} n="star" s={s} c={i <= n ? c : C.dune} fill={i <= n} />)}</View>;
/** Étiquette de niveau CECRL. */
export const LEVEL_COLOR: Record<string, string> = { A1: '#1F7A5A', A2: '#22757A', B1: '#3D5590', B2: '#6E3D8C', C1: '#B3362B' };
export const Tag = ({ label, c = C.navy }: { label: string; c?: string }) => <View style={{ backgroundColor: c, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' }}><T v="smallb" c={C.white} style={{ fontSize: 13, lineHeight: 18 }}>{label}</T></View>;
/** Garde l'écran allumé. Un navigateur peut refuser : l'exercice continue quand même. */
export const useAwake = () => useEffect(() => { const tag = 'cap' + Math.random(); const on = activateKeepAwakeAsync(tag).then(() => true, () => false); return () => { on.then(x => x ? deactivateKeepAwake(tag) : undefined).catch(() => {}); }; }, []);
