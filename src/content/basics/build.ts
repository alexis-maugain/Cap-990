import type { Category, Cefr, Ex, Level, Line, Notion, Skill, Word } from '../../types';
import { talk } from '../build';

/** Conventions d'écriture (les mêmes que pour les questions TOEIC) :
 *  - q() : la BONNE réponse est toujours écrite en premier, l'affichage est mélangé ici de façon stable ;
 *  - une explication par mauvaise réponse ;
 *  - les identifiants viennent de la position : ajoutez toujours un exercice À LA FIN de la liste. */
type Opt = { clip?: [number, number]; say?: string };
export type Raw =
  | { t: 'mcq'; lvl: Level; text: string; ch: string[]; why: string; wr: string[] } & Opt
  | { t: 'tf'; lvl: Level; text: string; ok: boolean; why: string } & Opt
  | { t: 'gap'; lvl: Level; text: string; ans: string; hint: string; why: string } & Opt;
export const q = (lvl: Level, text: string, ch: string[], why: string, wr: string[], o: Opt = {}): Raw => ({ t: 'mcq', lvl, text, ch, why, wr, ...o });
export const vf = (lvl: Level, text: string, ok: boolean, why: string, o: Opt = {}): Raw => ({ t: 'tf', lvl, text, ok, why, ...o });
/** Trou à remplir au clavier. Plusieurs réponses possibles : séparées par « | ». */
export const gap = (lvl: Level, text: string, ans: string, hint: string, why: string, o: Opt = {}): Raw => ({ t: 'gap', lvl, text, ans, hint, why, ...o });

const hash = (s: string) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function shuffle(n: number, seed: string) {
  const o = Array.from({ length: n }, (_, i) => i); let h = hash(seed);
  for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
const one = (t: string, v: Line['v'] = 'us-f'): Line[] => [{ v, t }];
export const VOICES: Line['v'][] = ['us-f', 'gb-m', 'us-m', 'gb-f', 'au-f', 'ca-m'];

export function fromRaw(id: string, topic: string, r: Raw, ctx: { passage?: string; lines?: Line[] } = {}): Ex {
  const lines = r.say ? one(r.say) : ctx.lines, base = { id, topic, lvl: r.lvl, why: r.why, clip: r.clip, passage: ctx.passage, lines };
  if (r.t === 'tf') return { ...base, type: 'tf', ask: lines ? 'Écoutez : vrai ou faux ?' : 'Vrai ou faux ?', text: r.text, choices: ['Vrai', 'Faux'], answer: r.ok ? 0 : 1, wrong: r.ok ? ['', r.why] : [r.why, ''] };
  if (r.t === 'gap') {
    if (!r.text.includes('___')) throw new Error('Trou absent : ' + id);
    return { ...base, type: 'gap', ask: lines ? 'Écoutez et écrivez le mot manquant' : 'Écrivez le mot manquant', text: r.text, hint: r.hint, accept: r.ans.split('|') };
  }
  if (r.wr.length !== r.ch.length - 1 || new Set(r.ch).size !== r.ch.length) throw new Error('Exercice mal formé : ' + id);
  const o = shuffle(r.ch.length, id + r.text);
  return { ...base, type: lines ? 'listen' : 'mcq', ask: r.text.includes('___') ? 'Complétez la phrase' : lines ? 'Écoutez, puis répondez' : 'Choisissez la bonne réponse', text: r.text, choices: o.map(i => r.ch[i]), answer: o.indexOf(0), wrong: o.map(i => (i ? r.wr[i - 1] : '')) };
}

const clean = (s: string) => s.replace(/\[|\]/g, '');
const lvlAt = (i: number): Level => Math.min(3, Math.floor(i / 2) + 1) as Level;
/** Mots qui gardent leur majuscule même s'ils ne sont plus en tête de phrase. */
const PROPER = /^(I|I['’]\w+|Anna|Paul|Tom|Emma|Mr\.|Ms\.|London|Paris|English)$/;
/** Chaque exemple « She [works] here. » donne deux exercices : remettre dans l'ordre, écouter et compléter. */
function fromExample(topic: string, why: string, [en, fr]: [string, string], i: number): Ex[] {
  const full = clean(en), key = en.match(/\[(.+?)\]/)?.[1]; if (!key) throw new Error('Mot clé absent : ' + en);
  const t = full.replace(/[.?!]$/, '').split(' ').map((w, j) => (j || PROPER.test(w) ? w : w[0].toLowerCase() + w.slice(1)));
  let o = shuffle(t.length, topic + i + full); if (o.every((x, j) => x === j)) o = [...o].reverse();
  return [
    { id: `${topic}-o${i}`, topic, lvl: lvlAt(i), type: 'order', ask: 'Remettez les mots dans l’ordre', text: fr, accept: [full], tokens: o.map(j => t[j]), why },
    { id: `${topic}-d${i}`, topic, lvl: lvlAt(i), type: 'gap', ask: 'Écoutez et écrivez ce qui manque', text: en.replace(/\[.+?\]/, '___'), hint: fr, accept: [key], lines: one(full, VOICES[i % VOICES.length]), why },
  ];
}
type Head = { id: string; cat: Category; cefr: Cefr; title: string; goal: string; rule: string; points?: string[]; table?: string[][]; trap?: string; skills?: Skill[] };
export const grammar = ({ examples, ex, ...h }: Head & { examples: [string, string][]; ex: Raw[] }): Notion => ({
  ...h, points: h.points ?? [], skills: h.skills ?? [], words: [], examples: examples.map(([a, b]) => [clean(a), b]),
  ex: [...ex.map((r, i) => fromRaw(`${h.id}-${i}`, h.id, r)), ...examples.flatMap((e, i) => fromExample(h.id, h.rule, e, i))],
});

/** [anglais, français, phrase avec le [mot] à retrouver] */
export type RawWord = [string, string, string];
export const toWord = (id: string, [en, fr, ex]: RawWord): Word => {
  const m = ex.match(/\[(.+?)\]/); if (!m) throw new Error('Mot clé absent : ' + ex);
  return { id, en, fr, ex: ex.replace(/\[.+?\]/, '___'), cloze: m[1] };
};
/** Une liste de mots donne trois niveaux : reconnaître, retrouver, écrire. */
export const vocab = ({ list, ...h }: Head & { list: RawWord[] }): Notion => {
  const words = list.map((r, i) => toWord(`w-${h.id}-${i}`, r)), n = words.length;
  const pick = (id: string, lvl: Level, w: Word, i: number, to: 'fr' | 'en', audio: boolean): Ex => {
    const all = [w, ...[3, 5, 7].map(d => words[(i + d) % n])], o = shuffle(4, id);
    const back = (x: Word) => (to === 'fr' ? `« ${x.fr} » se dit « ${x.en} ».` : `« ${x.en} » veut dire « ${x.fr} ».`);
    return {
      id, topic: h.id, lvl, type: audio ? 'listen' : 'mcq', ask: audio ? 'Écoutez : que veut dire ce que vous entendez ?' : to === 'fr' ? 'Que veut dire cette expression ?' : 'Comment dit-on en anglais ?',
      text: audio ? undefined : to === 'fr' ? w.en : w.fr, choices: o.map(k => all[k][to]), answer: o.indexOf(0), wrong: o.map(k => (k ? back(all[k]) : '')),
      lines: audio ? one(w.en, VOICES[i % VOICES.length]) : undefined, why: `${w.en} = ${w.fr}. Exemple : ${w.ex.replace('___', w.cloze)}`,
    };
  };
  return {
    ...h, points: h.points ?? [], skills: h.skills ?? ['vocab'], words, examples: words.slice(0, 4).map(w => [w.ex.replace('___', w.cloze), `${w.en} = ${w.fr}`]),
    ex: words.flatMap((w, i): Ex[] => [
      pick(`${h.id}-a${i}`, 1, w, i, 'fr', false), pick(`${h.id}-b${i}`, 2, w, i, 'en', false), pick(`${h.id}-c${i}`, 2, w, i, 'fr', true),
      { id: `${h.id}-e${i}`, topic: h.id, lvl: 3, type: 'gap', ask: 'Écrivez le mot manquant', text: w.ex, hint: w.fr, accept: [w.cloze], why: `${w.en} = ${w.fr}.` },
    ]),
  };
};
/** Texte à lire ou audio à écouter, suivi de questions. */
export const reading = ({ text, ex, ...h }: Head & { text: string; ex: Raw[] }): Notion => ({ ...h, points: h.points ?? [], skills: h.skills ?? ['detail', 'gist'], words: [], examples: [], ex: ex.map((r, i) => fromRaw(`${h.id}-${i}`, h.id, r, { passage: text })) });
export const listening = ({ audio, ex, ...h }: Head & { audio: string; ex: Raw[] }): Notion => ({ ...h, points: h.points ?? [], skills: h.skills ?? ['detail', 'gist'], words: [], examples: [], ex: ex.map((r, i) => fromRaw(`${h.id}-${i}`, h.id, r, { lines: talk(audio) })) });
