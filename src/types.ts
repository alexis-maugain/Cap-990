export type Part = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const PARTS: Part[] = [1, 2, 3, 4, 5, 6, 7];
export type Skill =
  | 'photo' | 'wh' | 'yesno' | 'indirect' | 'statement'
  | 'gist' | 'detail' | 'inference' | 'intent' | 'graphic'
  | 'wordform' | 'verb' | 'connector' | 'prep' | 'pronoun' | 'vocab'
  | 'coherence' | 'notq' | 'synonym' | 'insertion' | 'cross';
export type Accent = 'us' | 'gb' | 'ca' | 'au';
export type Voice = `${Accent}-${'f' | 'm'}`;
export type Line = { v: Voice; t: string };
export type Doc = { kind: string; title?: string; meta?: string[]; body?: string; table?: string[][] };
export type Question = {
  id: string; part: Part; skill: Skill; diff: 1 | 2 | 3;
  stem: string; choices: string[]; answer: number;
  why: string; wrong: string[]; tip: string; mnemo?: string;
};
/** Un « groupe » = un support (audio, texte, image) et ses questions. */
export type Group = {
  id: string; part: Part; title?: string; scene?: string;
  lines?: Line[]; docs?: Doc[]; graphic?: Doc; qs: Question[];
};
export type Cause = 'connaissance' | 'lecture' | 'distraction' | 'temps' | 'fatigue';
export type Attempt = {
  q: string; part: Part; skill: Skill; diff: number; ok: boolean; choice: number | null;
  ms: number; at: number; session: string; minute: number; cause?: Cause;
  mode: 'diag' | 'train' | 'exam'; replays?: number;
};
export type CardKind = 'regle' | 'structure' | 'vocab' | 'expression' | 'piege' | 'strategie' | 'erreur' | 'mot' | 'video';
export type Card = { id: string; kind: CardKind; front: string; back: string; ex?: string; cloze?: string; mnemo?: string };
export type CardState = {
  id: string; stability: number; ease: number; due: number; last: number;
  reps: number; lapses: number; recallOk: number; longRecall: number;
};
export type Duration = 30 | 60 | 90 | 120;
export type Slot = { time: string; minutes: Duration; focus: 'listening' | 'reading' | 'mixte' };
export type Plan = { examDate: string; days: number[]; slots: Slot[]; examDay: number; dailyGoal: number; weeklyGoal: number };
export type SessionLog = {
  id: string; at: number; minutes: number; n: number; ok: number; avgMs: number; title: string;
  early: number | null; late: number | null; xp: number; mode: 'diag' | 'train' | 'endurance' | 'exam' | 'lesson' | 'review' | 'cards' | 'video'; target: number;
  /** Points Nilo gagnés, et identifiant de la leçon ou de la vidéo concernée. */
  points?: number; ref?: string;
};
export type ExamResult = {
  id: string; at: number; L: number; R: number; total: number; kind: 'full' | 'listening' | 'reading';
  byPart: Partial<Record<Part, { ok: number; n: number; ms: number }>>;
  answers: Record<string, number | null>; times: Record<string, number>; minutes: number; blank: number; repeated: boolean;
};

/* ───────── Parcours des bases, vidéos et points ───────── */
export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type Level = 1 | 2 | 3;
export type ExType = 'mcq' | 'tf' | 'gap' | 'order' | 'listen';
/** Exercice unique pour les leçons, les révisions et les quiz vidéo. */
export type Ex = {
  id: string; topic: string; type: ExType; lvl: Level;
  ask: string; text?: string; hint?: string; passage?: string; lines?: Line[];
  /** Choix déjà mélangés (mcq, tf, listen) et position de la bonne réponse. */
  choices?: string[]; answer?: number; wrong?: string[];
  /** Réponses écrites acceptées (gap, order) ; la première est affichée. */
  accept?: string[]; tokens?: string[];
  why: string;
  /** Passage de la vidéo à réécouter, en secondes. */
  clip?: [number, number];
};
export type Word = { id: string; en: string; fr: string; ex: string; cloze: string };
export type Category = 'grammaire' | 'conjugaison' | 'phrases' | 'vocabulaire' | 'lecture' | 'ecoute' | 'expressions';
export type Notion = {
  id: string; cat: Category; cefr: Cefr; title: string; goal: string;
  rule: string; points: string[]; table?: string[][]; trap?: string;
  examples: [string, string][]; words: Word[]; ex: Ex[]; skills: Skill[];
};
export type Theme =
  | 'gaming' | 'voyage' | 'mode' | 'design' | 'tech' | 'cinema' | 'musique' | 'sport' | 'cuisine' | 'auto' | 'business' | 'marketing'
  | 'archi' | 'photo' | 'espace' | 'histoire' | 'societe' | 'nature' | 'dev' | 'humour' | 'art' | 'eco' | 'ia' | 'culture';
export type Video = {
  id: string; title: string; channel: string; themes: Theme[]; secs: number; level: Cefr;
  desc: string; skills: string[]; source: string; words: Word[]; quiz: Ex[];
};
/** Une réponse hors format TOEIC : leçon, révision ou quiz vidéo. */
export type Practice = { e: string; topic: string; ok: boolean; at: number; kind: 'lesson' | 'review' | 'video'; type: ExType };
export type Best = { best: number; at: number; n: number };
export type Slot2 = 'hat' | 'eyes' | 'neck' | 'hand' | 'aura';
