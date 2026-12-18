import type { Doc, Group, Line, Part, Question, Skill, Voice } from '../types';

/** Convention d'écriture : la PREMIÈRE proposition est toujours la bonne.
 *  L'ordre affiché est mélangé ici, de façon stable, pour chaque question. */
export type RawQ = [Skill, 1 | 2 | 3, string, string[], string, string[], string, string?];

const hash = (s: string) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

export function build(id: string, part: Part, r: RawQ): Question {
  const [skill, diff, stem, ch, why, wr, tip, mnemo] = r;
  if (ch.length !== (part === 2 ? 3 : 4) || wr.length !== ch.length - 1) throw new Error(`Question mal formée : ${id}`);
  let order = ch.map((_, i) => i);
  if (skill === 'insertion') order.sort((a, b) => ch[a].localeCompare(ch[b]));
  else {
    let h = hash(id + stem);
    for (let i = order.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    if (ch.every(c => /^\$?[\d:.,]+/.test(c))) order.sort((a, b) => parseFloat(ch[a].replace(/[$,]/g, '').replace(':', '.')) - parseFloat(ch[b].replace(/[$,]/g, '').replace(':', '.')));
  }
  return { id, part, skill, diff, stem: stem.replace('-------', '_______'), choices: order.map(i => ch[i]), answer: order.indexOf(0), why, wrong: order.map(i => (i ? wr[i - 1] : '')), tip, mnemo };
}

/** "us-f: Hello | gb-m: Hi" → répliques */
export const talk = (s: string): Line[] => s.trim().split('\n').map(l => { const m = l.trim().match(/^(\w\w-[fm]): (.*)$/); if (!m) throw new Error('Réplique invalide : ' + l); return { v: m[1] as Voice, t: m[2] }; });

export const group = (id: string, part: Part, g: Omit<Group, 'id' | 'part' | 'qs'>, qs: RawQ[]): Group =>
  ({ id, part, ...g, docs: g.docs?.map(d => ({ ...d, body: d.body?.replaceAll('-------', '_______') })), qs: qs.map((q, i) => build(`${id}-${i + 1}`, part, q)) });
export type { Doc };
