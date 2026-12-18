import type { Group, Line, Voice } from '../types';
import { NOTIONS } from '../content/basics';
import { VIDEOS } from '../content/videos';
import { BANK } from '../content';

/** Parts 1 et 2 : « A. … », « B. … » */
export const spoken = (lines: Line[], part: number): Line[] => part > 2 ? lines : lines.map((l, i) => { const k = part === 1 ? i : i - 1; return k < 0 ? l : { ...l, t: `${'ABCD'[k]}. ${l.t}` }; });
/** Nom du fichier audio d'une réplique : il ne dépend que de la voix et du texte. */
export function clipKey({ v, t }: Line) {
  let a = 0xdeadbeef, b = 0x41c6ce57; const s = `${v}|${t}`;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}
export const WORD_VOICE: Voice = 'us-f', STEM_VOICE: Voice = 'us-m';
const groupLines = (g: Group): Line[] => g.lines ? [...spoken(g.lines, g.part), ...(g.part > 2 ? g.qs.map(q => ({ v: STEM_VOICE, t: q.stem })) : [])] : [];
/** Tout ce que l'application peut lire à voix haute. `npm run voix` fabrique les fichiers, les tests vérifient qu'aucun ne manque. */
export function allLines(): Line[] {
  const say = (t: string): Line => ({ v: WORD_VOICE, t });
  const xs = [...BANK.flatMap(groupLines), ...NOTIONS.flatMap(n => [...n.ex.flatMap(e => e.lines ?? []), ...n.examples.map(([en]) => say(en)), ...n.words.map(w => say(w.ex.replace('___', w.cloze)))]), ...VIDEOS.flatMap(v => [...v.words.map(w => say(w.en)), ...v.quiz.flatMap(e => e.lines ?? [])])];
  return [...new Map(xs.map(l => [clipKey(l), l])).values()];
}
