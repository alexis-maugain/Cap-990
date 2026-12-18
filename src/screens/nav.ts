import type { Session } from '../engine/coach';
import type { Level } from '../types';
export type News = { badges: string[]; stage: number | null; challenges: string[]; points: number };
export type Routes = {
  Tabs: { screen?: string } | undefined; Session: { session: Session }; Summary: { id: string; news: News; level: [number, number] };
  Cards: { n: number; kind?: string }; Memory: undefined; Exam: { kind: 'full' | 'listening' | 'reading' }; Report: { id: string };
  Lesson: { id: string; lvl?: Level }; Review: { topic?: string }; Watch: { id: string };
  Nilo: undefined; Rewards: undefined; Settings: undefined; Coach: undefined; Calendar: undefined;
};
