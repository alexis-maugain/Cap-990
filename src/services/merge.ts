import type { Data } from '../store';
import type { Best, CardState, Practice } from '../types';
const uniq = <T,>(a: T[] = [], b: T[] = [], k: (x: T) => string) => { const m = new Map<string, T>(); [...a, ...b].forEach(x => m.set(k(x), x)); return [...m.values()]; };
const latest = (a: Record<string, CardState> = {}, b: Record<string, CardState> = {}) => { const o = { ...a }; Object.values(b).forEach(c => { if (!o[c.id] || c.last >= o[c.id].last) o[c.id] = c; }); return o; };
const best = (a: Record<string, Best> = {}, b: Record<string, Best> = {}) => { const o = { ...a }; Object.entries(b).forEach(([k, v]) => { const p = o[k]; o[k] = p ? { best: Math.max(p.best, v.best), at: Math.max(p.at, v.at), n: Math.max(p.n, v.n) } : v; }); return o; };
/** Fusion sans perte de deux appareils : les historiques s'additionnent, les réglages les plus récents gagnent. */
export function merge(local: Data, remote: Data): Data {
  const [old, recent] = local.updatedAt >= remote.updatedAt ? [remote, local] : [local, remote];
  return { ...old, ...recent, cards: latest(old.cards, recent.cards), topics: latest(old.topics, recent.topics), lessons: best(old.lessons, recent.lessons), videos: best(old.videos, recent.videos),
    attempts: uniq(old.attempts, recent.attempts, a => a.q + a.at).sort((a, b) => a.at - b.at), practice: uniq(old.practice, recent.practice, (p: Practice) => p.e + p.at).sort((a, b) => a.at - b.at),
    sessions: uniq(old.sessions, recent.sessions, s => s.id).sort((a, b) => a.at - b.at), exams: uniq(old.exams, recent.exams, e => e.id).sort((a, b) => a.at - b.at),
    // la plus ancienne date d'une évolution est la vraie
    evos: uniq([...(old.evos ?? []), ...(recent.evos ?? [])].sort((a, b) => b.at - a.at), [], e => String(e.i)).sort((a, b) => a.i - b.i),
    points: Math.max(old.points ?? 0, recent.points ?? 0), evoShown: Math.max(old.evoShown ?? 0, recent.evoShown ?? 0), gift: [old.gift ?? '', recent.gift ?? ''].sort().at(-1)!,
    badges: [...new Set([...old.badges, ...recent.badges])], claimed: [...new Set([...old.claimed, ...recent.claimed])], xp: Math.max(old.xp, recent.xp), stage: Math.max(old.stage, recent.stage), onboarded: old.onboarded || recent.onboarded };
}
/** Première connexion sur un appareil : les réglages du compte l'emportent, l'historique s'additionne.
 *  Données d'un autre compte sur le même navigateur : elles ne sont jamais mélangées. */
export function combine(local: Data, remote: Data | null, owner: string | null, id: string, blank: Data): Data {
  if (owner && owner !== id) return remote ?? { ...blank, onboarded: true };
  return remote ? merge(owner === id ? local : { ...local, updatedAt: 0 }, remote) : local;
}
