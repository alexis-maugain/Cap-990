import type { Group, Part, Question, Skill } from '../types';
import { LISTENING12 } from './listening12';
import { LISTENING34 } from './listening34';
import { READING56 } from './reading56';
import { READING7 } from './reading7';

export const CORE: Group[] = [...LISTENING12, ...LISTENING34, ...READING56, ...READING7];
/** Banque vivante : le contenu embarqué + les groupes vérifiés reçus du serveur. */
export let BANK: Group[] = CORE;
let byQ = index(CORE);
function index(gs: Group[]) { const m = new Map<string, { q: Question; g: Group }>(); gs.forEach(g => g.qs.forEach(q => m.set(q.id, { q, g }))); return m; }
export function addGroups(extra: Group[]) { const ids = new Set(CORE.map(g => g.id)); BANK = [...CORE, ...extra.filter(g => !ids.has(g.id))]; byQ = index(BANK); }
export const getQ = (id: string) => byQ.get(id);

export const PART_INFO: Record<Part, { name: string; fr: string; n: number; section: 'L' | 'R'; target: number }> = {
  1: { name: 'Photographs', fr: 'Photos', n: 6, section: 'L', target: 12 },
  2: { name: 'Question-Response', fr: 'Questions-réponses', n: 25, section: 'L', target: 12 },
  3: { name: 'Conversations', fr: 'Conversations', n: 39, section: 'L', target: 25 },
  4: { name: 'Talks', fr: 'Exposés', n: 30, section: 'L', target: 25 },
  5: { name: 'Incomplete Sentences', fr: 'Phrases à compléter', n: 30, section: 'R', target: 20 },
  6: { name: 'Text Completion', fr: 'Textes à compléter', n: 16, section: 'R', target: 30 },
  7: { name: 'Reading Comprehension', fr: 'Compréhension écrite', n: 54, section: 'R', target: 60 },
};
export const SKILL_LABEL: Record<Skill, string> = {
  photo: 'Décrire une photo', wh: 'Questions en WH-', yesno: 'Questions fermées', indirect: 'Demandes et suggestions', statement: 'Réagir à une affirmation',
  gist: 'Idée principale', detail: 'Information précise', inference: 'Déduction', intent: 'Intention de celui qui parle', graphic: 'Audio + document',
  wordform: 'Nature des mots', verb: 'Temps et formes du verbe', connector: 'Connecteurs', prep: 'Prépositions', pronoun: 'Pronoms et relatifs', vocab: 'Vocabulaire en contexte',
  coherence: 'Phrase à insérer (Part 6)', notq: 'Questions NOT', synonym: 'Synonyme en contexte', insertion: 'Place d’une phrase', cross: 'Croiser plusieurs documents',
};
