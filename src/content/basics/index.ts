import type { Category, Cefr, Ex, Notion, Word } from '../../types';
import { GRAMMAR } from './grammar';
import { SENTENCES } from './sentences';
import { TENSES } from './tenses';
import { TEXTS } from './texts';
import { WORDS } from './words';

/** Ajouter une notion : l'écrire dans l'un de ces fichiers. Elle apparaît partout (parcours, révisions, objectifs). */
export const NOTIONS: Notion[] = [...GRAMMAR, ...TENSES, ...SENTENCES, ...WORDS, ...TEXTS];
export const NOTION: Record<string, Notion> = Object.fromEntries(NOTIONS.map(n => [n.id, n]));
export const EXERCISES: Record<string, Ex> = Object.fromEntries(NOTIONS.flatMap(n => n.ex.map(e => [e.id, e])));
export const NOTION_WORDS: Word[] = NOTIONS.flatMap(n => n.words);

export const CEFRS: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const CATEGORIES: { id: Category; name: string; sub: string }[] = [
  { id: 'grammaire', name: 'Grammaire', sub: 'Les règles qui reviennent partout' },
  { id: 'conjugaison', name: 'Conjugaison', sub: 'Choisir et former le bon temps' },
  { id: 'phrases', name: 'Construire des phrases', sub: 'Affirmer, nier, questionner, relier' },
  { id: 'vocabulaire', name: 'Vocabulaire', sub: 'Quotidien, travail, voyage, technologie' },
  { id: 'expressions', name: 'Expressions courantes', sub: 'Les blocs tout faits des conversations' },
  { id: 'lecture', name: 'Compréhension écrite', sub: 'Textes courts et questions' },
  { id: 'ecoute', name: 'Compréhension orale', sub: 'Dialogues, annonces, messages' },
];
