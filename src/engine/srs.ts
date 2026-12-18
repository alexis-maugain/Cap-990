import type { Card, CardState } from '../types';
import { DAY } from './score';
export type Grade = 0 | 1 | 2 | 3; // oublié, difficile, bien, facile
export type Mode = 'flash' | 'recall';
export const fresh = (id: string): CardState => ({ id, stability: 0, ease: 2.3, due: 0, last: 0, reps: 0, lapses: 0, recallOk: 0, longRecall: 0 });

/** Répétition espacée. « recall » = réponse produite de mémoire ; « flash » = simple reconnaissance. */
export function review(s: CardState, g: Grade, mode: Mode, now = Date.now()): CardState {
  const gap = s.last ? (now - s.last) / DAY : 0; let { stability, ease } = s;
  if (g === 0) { stability = s.reps ? Math.max(.007, Math.min(1, stability * .2)) : .007; ease = Math.max(1.3, ease - .2); }
  else if (stability < .5) stability = [0, .5, 1, 3][g];
  else { const early = Math.min(1, gap / stability); stability *= 1 + ([0, .2, ease - 1, ease - .5][g] * early); ease = Math.min(2.8, Math.max(1.3, ease + [0, -.1, 0, .08][g])); }
  if (g > 0 && mode === 'flash') stability = Math.min(stability, 21); // reconnaître ne suffit pas pour espacer longtemps
  const recalled = mode === 'recall' && g >= 2;
  return { ...s, stability, ease, last: now, due: now + stability * DAY, reps: s.reps + 1, lapses: s.lapses + (g === 0 && s.reps ? 1 : 0),
    recallOk: g === 0 ? Math.max(0, s.recallOk - 1) : s.recallOk + (recalled ? 1 : 0), longRecall: g === 0 ? 0 : s.longRecall + (recalled && gap >= 6 ? 1 : 0) };
}
export type Status = 'nouvelle' | 'fragile' | 'reconnue' | 'acquise' | 'maitrisee';
export const STATUS_LABEL: Record<Status, string> = { nouvelle: 'Nouvelle', fragile: 'Fragile', reconnue: 'Reconnue', acquise: 'Rappelée', maitrisee: 'Maîtrisée' };
/** Reconnue ≠ maîtrisée : il faut deux rappels de mémoire réussis à au moins 6 jours d'écart. */
export function status(s?: CardState): Status {
  if (!s?.reps) return 'nouvelle'; if (s.longRecall >= 2) return 'maitrisee'; if (s.recallOk >= 2) return 'acquise'; return s.stability >= .5 ? 'reconnue' : 'fragile';
}
export function queue(cards: Card[], st: Record<string, CardState>, n: number, now = Date.now()) {
  const due = cards.filter(c => st[c.id]?.reps && st[c.id].due <= now).sort((a, b) => st[a.id].due - st[b.id].due);
  const news = cards.filter(c => !st[c.id]?.reps);
  // alterner les familles de fiches nouvelles plutôt que de servir 20 règles d'affilée
  const by = new Map<string, Card[]>(); news.forEach(c => by.set(c.kind, [...(by.get(c.kind) ?? []), c]));
  const mix: Card[] = []; for (let i = 0; mix.length < news.length; i++) for (const l of by.values()) if (l[i]) mix.push(l[i]);
  return [...due, ...mix].slice(0, n);
}
export const modeFor = (c: Card, s?: CardState): Mode => c.cloze && s?.reps ? 'recall' : 'flash';
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/-/g, ' ').replace(/[^a-z ]/g, '').replace(/ +/g, ' ').trim();
export const checkRecall = (input: string, expected: string) => norm(input) === norm(expected);
export const forecast = (st: Record<string, CardState>, days: number, now = Date.now()) => Array.from({ length: days }, (_, d) => Object.values(st).filter(s => s.reps && (d === 0 ? s.due <= now + DAY : s.due > now + d * DAY && s.due <= now + (d + 1) * DAY)).length);
