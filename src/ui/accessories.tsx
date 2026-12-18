import React from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Palette } from '../content/evolutions';

/** Dessin des accessoires, dans le repère de la tête de Nilo : œil en (11, -2), sommet vers y = -34, bras droits vers x = 56. */
type D = (p: Palette) => React.ReactNode;
const N = '#182B5B', W = '#FFFFFF', O = '#F2C14E', R = '#D13B22', K = '#0E1A3C';
const star = (x: number, y: number, r: number) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
export const Star = ({ x, y, r, fill = O, line = K }: { x: number; y: number; r: number; fill?: string; line?: string }) => <Path d={star(x, y, r)} fill={fill} stroke={line} strokeWidth={2} strokeLinejoin="round" />;

const line = { strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
export const FRONT: Record<string, D> = {
  bonnet: p => <G transform="translate(5 -28) rotate(9)"><Path d="M-21 0Q-24 -22 0 -23Q24 -22 21 0Z" fill={W} stroke={p.line} {...line} /><Rect x={-23} y={-5} width={46} height={10} rx={4} fill={N} stroke={p.line} {...line} /><Circle cx={0} cy={-25} r={5} fill={R} stroke={p.line} {...line} /></G>,
  casque: p => <G><Path d="M-24 2C-26 -46 34 -48 30 -10" fill="none" stroke={N} strokeWidth={7} strokeLinecap="round" /><Rect x={-34} y={-8} width={17} height={25} rx={8} fill="#EC6A45" stroke={p.line} {...line} /></G>,
  casquette: p => <G transform="translate(5 -27) rotate(9)"><Path d="M-25 -5Q-27 -25 0 -25Q27 -25 25 -5Z" fill={W} stroke={p.line} {...line} /><Path d="M-20 -5H22V4H-20Z" fill={N} stroke={p.line} {...line} /><Path d="M0 4H31Q28 11 4 9Z" fill={K} stroke={p.line} {...line} /><Star x={2} y={-14} r={7} line={p.line} /></G>,
  toque: p => <G transform="translate(4 -28) rotate(8)"><Path d="M-16 -4H16V6Q0 12 -16 6Z" fill={N} stroke={p.line} {...line} /><Path d="M-31 -8L0 -22L31 -8L0 5Z" fill={N} stroke={p.line} {...line} /><Path d="M0 -8L24 -2V12" fill="none" stroke={O} {...line} /><Circle cx={24} cy={14} r={4} fill={O} /></G>,
  couronne: p => <G transform="translate(4 -30) rotate(8)"><Path d="M-19 8L-24 -15L-10 -4L0 -24L10 -4L24 -15L19 8Z" fill={O} stroke={p.line} {...line} /><Circle cx={0} cy={1} r={4} fill={R} /><Circle cx={-11} cy={2} r={2.6} fill="#3A7BD9" /><Circle cx={11} cy={2} r={2.6} fill="#3A7BD9" /></G>,
  lunettes: p => <G fill="none" stroke={p.line} strokeLinecap="round"><Circle cx={11} cy={-2} r={15} strokeWidth={4} /><Path d="M-4 -4L-24 -8M26 -4L33 -5" strokeWidth={4} /><Path d="M3 -9Q7 -13 12 -12" stroke={W} strokeWidth={3} /></G>,
  visiere: p => <G><Path d="M-5 -12H29Q33 8 12 11Q-5 9 -5 -12Z" fill={K} stroke={p.line} {...line} /><Path d="M-5 -10L-24 -12" stroke={K} strokeWidth={5} strokeLinecap="round" /><Path d="M2 -6L9 -6" stroke={W} strokeWidth={3} strokeLinecap="round" /></G>,
  lunettes3d: p => <G><Rect x={-5} y={-14} width={25} height={21} rx={4} fill={W} stroke={p.line} {...line} /><Rect x={-1} y={-10} width={17} height={13} rx={2} fill="#E5484D" opacity={.85} /><Rect x={20} y={-13} width={13} height={18} rx={3} fill={W} stroke={p.line} {...line} /><Rect x={23} y={-9} width={7} height={10} rx={2} fill="#2BB3D6" /><Path d="M-5 -9L-24 -11" stroke={W} strokeWidth={5} strokeLinecap="round" /></G>,
  foulard: p => <G><Path d="M-32 15Q-6 38 25 20L22 31Q-6 45 -34 27Z" fill="#E5484D" stroke={p.line} {...line} /><Path d="M6 32L2 50L14 46L20 52L18 30Z" fill="#E5484D" stroke={p.line} {...line} /></G>,
  cravate: p => <G transform="translate(8 28)"><Path d="M-6 0H8L5 9H-3Z" fill={N} stroke={p.line} {...line} /><Path d="M-3 9H5L11 27L1 36L-9 27Z" fill={N} stroke={p.line} {...line} /><Path d="M-5 18L8 24" stroke={O} strokeWidth={3} /></G>,
  noeud: p => <G transform="translate(8 30)"><Path d="M0 0L-18 -9V11ZM0 0L18 -9V11Z" fill="#E85C9C" stroke={p.line} {...line} /><Circle r={5} fill="#E85C9C" stroke={p.line} {...line} /></G>,
  medaille: p => <G><Path d="M-22 22L4 38L22 22" fill="none" stroke="#3A7BD9" strokeWidth={6} strokeLinejoin="round" /><Circle cx={4} cy={44} r={11} fill={O} stroke={p.line} {...line} /><Star x={4} y={44} r={6} fill={W} line={O} /></G>,
  longuevue: p => <G transform="translate(52 4) rotate(-18)"><Rect x={-14} y={-5} width={18} height={10} rx={2} fill="#B97A2B" stroke={p.line} {...line} /><Rect x={3} y={-8} width={18} height={16} rx={2} fill={O} stroke={p.line} {...line} /></G>,
  plume: p => <G transform="translate(56 4) rotate(16)"><Path d="M0 20V-6" stroke={p.line} strokeWidth={4} strokeLinecap="round" /><Path d="M0 6Q-13 -10 4 -32Q14 -12 0 6Z" fill={W} stroke={p.line} {...line} /></G>,
  sceptre: p => <G transform="translate(58 4) rotate(8)"><Path d="M0 32V-12" stroke={O} strokeWidth={7} strokeLinecap="round" /><Path d="M0 32V-12" stroke={p.line} strokeWidth={1.5} /><Star x={0} y={-22} r={13} line={p.line} /></G>,
  popcorn: p => <G transform="translate(57 8)"><Circle cx={-8} cy={-12} r={7} fill="#FFF3C4" stroke={p.line} strokeWidth={2} /><Circle cx={7} cy={-12} r={7} fill="#FFF3C4" stroke={p.line} strokeWidth={2} /><Circle cx={0} cy={-18} r={7} fill="#FFF3C4" stroke={p.line} strokeWidth={2} /><Path d="M-15 -10H15L10 18H-10Z" fill={W} stroke={p.line} {...line} /><Path d="M-6 -9L-4 17M6 -9L4 17" stroke={R} strokeWidth={5} /></G>,
  livre: p => <G transform="translate(56 6) rotate(-8)"><Path d="M0 -10Q-10 -17 -19 -12V12Q-10 7 0 13Q10 7 19 12V-12Q10 -17 0 -10Z" fill={W} stroke={p.line} {...line} /><Path d="M0 -10V13M-13 -5H-6M-13 1H-6M6 -5H13M6 1H13" stroke={p.line} strokeWidth={2.2} strokeLinecap="round" /></G>,
};
/** Derrière Nilo, dans le repère du dessin complet (coquille centrée en 92, 88). */
export const BACK: Record<string, D> = {
  bulles: p => <G fill="none" stroke={p.fill} strokeWidth={3}><Circle cx={186} cy={62} r={9} /><Circle cx={172} cy={34} r={6} /><Circle cx={198} cy={30} r={5} /><Circle cx={6} cy={168} r={7} /><Circle cx={24} cy={188} r={4} /></G>,
  rayons: p => <G>{Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + .2, c = Math.cos(a), s = Math.sin(a); return <Path key={i} d={`M${92 + 88 * c} ${88 + 88 * s}L${92 + (i % 2 ? 97 : 102) * c} ${88 + (i % 2 ? 97 : 102) * s}`} stroke={p.fill} strokeWidth={5} strokeLinecap="round" />; })}</G>,
  etoiles: () => <G><Ellipse cx={96} cy={96} rx={106} ry={34} fill="none" stroke={O} strokeWidth={2} strokeDasharray="3 8" transform="rotate(-24 96 96)" />{[[8, 138, 8], [188, 52, 9], [160, 14, 6], [22, 22, 6], [200, 178, 6]].map(([x, y, r]) => <Star key={x} x={x} y={y} r={r} />)}</G>,
};
