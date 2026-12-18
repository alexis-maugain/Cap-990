import { wearAt } from '../content/evolutions';
import { evolutionOf, POINTS, START } from './points';

/** Version 1 → 2 : les points Nilo sont calculés à partir du travail déjà enregistré. Rien n'est supprimé. */
export function upgrade<T extends Record<string, any>>(old: T): T & Record<string, any> {
  const d: Record<string, any> = { ...old };
  if (typeof d.points !== 'number') {
    const ok = new Set((d.attempts ?? []).filter((a: any) => a.ok).map((a: any) => a.q)).size;
    const earned = ok * POINTS.ok + (d.exams ?? []).length * POINTS.examHalf + (d.badges ?? []).length * POINTS.badge;
    d.points = START + Math.max(earned, ((d.stage ?? 1) - 1) * 100);
  }
  const e = evolutionOf(d.points);
  d.evos ??= Array.from({ length: e }, (_, k) => ({ i: k + 1, at: d.updatedAt || Date.now() }));
  d.evoShown ??= 0; d.run ??= 0; d.practice ??= []; d.topics ??= {}; d.lessons ??= {}; d.videos ??= {}; d.themes ??= []; d.wear ??= wearAt(e); d.gift ??= '';
  return d as any;
}
