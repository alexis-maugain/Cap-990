import type { Cefr, Ex, Theme, Video } from '../../types';
import { fromRaw, shuffle, toWord, type Raw, type RawWord } from '../basics/build';

type RawVideo = {
  /** Code YouTube (après watch?v=). La vidéo est lue dans le lecteur officiel, jamais copiée. */
  id: string; title: string; channel: string; themes: Theme[]; secs: number; level: Cefr; desc: string; skills: string[]; source: string;
  /** Au moins 6 mots, avec des phrases originales. */
  words: RawWord[];
  /** Au moins 8 questions sur ce qui est réellement dit. L'option clip renvoie au passage, en secondes. */
  quiz: Raw[];
};

/** Quatre questions de vocabulaire s'ajoutent aux questions écrites à la main : deux sens, deux phrases à compléter. */
export function video({ words: raw, quiz, ...v }: RawVideo): Video {
  const topic = 'vid:' + v.id, words = raw.map((r, i) => toWord(`y-${v.id}-${i}`, r));
  const sense = (i: number): Ex => {
    const all = [0, 1, 2, 3].map(d => words[(i + d) % words.length]), id = `y-${v.id}-v${i}`, o = shuffle(4, id);
    return { id, topic, type: 'mcq', lvl: 1, ask: 'Vocabulaire de la vidéo : que veut dire…', text: all[0].en, choices: o.map(k => all[k].fr), answer: o.indexOf(0), wrong: o.map(k => (k ? `« ${all[k].fr} » se dit « ${all[k].en} ».` : '')), why: `${all[0].en} = ${all[0].fr}.` };
  };
  const fill = (i: number): Ex => ({ id: `y-${v.id}-f${i}`, topic, type: 'gap', lvl: 2, ask: 'Vocabulaire de la vidéo : complétez', text: words[i].ex, hint: words[i].fr, accept: [words[i].cloze], why: `${words[i].en} = ${words[i].fr}.` });
  const own = quiz.map((r, i) => fromRaw(`y-${v.id}-q${i}`, topic, r));
  return { ...v, words, quiz: [...own.slice(0, 4), sense(0), fill(3), ...own.slice(4), sense(1), fill(4)] };
}
