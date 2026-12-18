import * as Speech from 'expo-speech';
import type { Accent, Line, Voice } from '../types';
/** Lecteur ligne par ligne : une voix par interlocuteur, quatre accents.
 *  Pause et reprise se font au début de la réplique en cours (la pause native n'existe pas sur Android). */
const LANG: Record<Accent, string[]> = { us: ['en-US'], gb: ['en-GB'], ca: ['en-CA', 'en-US'], au: ['en-AU', 'en-GB'] };
const MALE = /\b(aaron|alex|arthur|daniel|fred|gordon|guy|james|lee|liam|nathan|oliver|reed|rishi|rocko|ryan|thomas|tom|william|david|mark|george|male)\b/i;
const FEMALE = /\b(allison|ava|catherine|flo|hazel|karen|kate|martha|matilda|moira|nicky|samantha|sandy|serena|shelley|susan|tessa|victoria|zira|aria|jenny|libby|sonia|natasha|clara|female)\b/i;
const ANDROID_MALE = /(iol|iom|tpd|sfg#male|gbb|gbd|rjs|aub|aud)/i;
const ODD = /\b(bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|junior|ralph|kathy|grandma|grandpa|eddy)\b/i;
let voices: Speech.Voice[] | null = null; const cache = new Map<Voice, { voice?: string; language: string; pitch: number }>();
export async function loadVoices() { try { voices = (await Promise.race([Speech.getAvailableVoicesAsync(), new Promise<Speech.Voice[]>(r => setTimeout(() => r([]), 2500))])).filter(v => /^en/i.test(v.language) && !ODD.test(v.name)); cache.clear(); } catch { voices = []; } return voices; }
export const hasVoices = () => voices == null || voices.length > 0;
export const missingAccents = () => voices?.length ? (['us', 'gb', 'ca', 'au'] as Accent[]).filter(a => !voices!.some(v => v.language.replace('_', '-').startsWith(LANG[a][0]))) : [];
function pick(v: Voice) {
  const hit = cache.get(v); if (hit) return hit; const [a, sex] = v.split('-') as [Accent, 'f' | 'm'];
  let out = { language: LANG[a][0], pitch: sex === 'm' ? .85 : 1.08 } as { voice?: string; language: string; pitch: number };
  for (const lang of LANG[a]) {
    const l = (voices ?? []).filter(x => x.language.replace('_', '-').startsWith(lang)).sort((x, y) => (y.quality === 'Enhanced' ? 1 : 0) - (x.quality === 'Enhanced' ? 1 : 0));
    if (!l.length) continue;
    const isM = (x: Speech.Voice) => (MALE.test(x.name) && !/female/i.test(x.name)) || ANDROID_MALE.test(x.identifier); const isF = (x: Speech.Voice) => FEMALE.test(x.name);
    const m = l.find(x => sex === 'm' ? isM(x) : isF(x) && !isM(x)); const any = m ?? l[sex === 'm' ? Math.min(1, l.length - 1) : 0];
    out = { voice: any.identifier, language: lang, pitch: m ? (a === 'ca' && lang !== 'en-CA' ? (sex === 'm' ? .92 : 1.06) : 1) : sex === 'm' ? .82 : 1.08 }; break;
  }
  cache.set(v, out); return out;
}
const wait = (ms: number, sig: { dead: boolean }) => new Promise<void>(r => { const t0 = Date.now(); const i = setInterval(() => { if (sig.dead || Date.now() - t0 >= ms) { clearInterval(i); r(); } }, 100); });
export const estimateMs = (t: string, rate = 1) => t.split(/\s+/).length / 2.6 * 1000 / rate + 500;
function say(l: Line, rate: number, sig: { dead: boolean }) {
  if (!hasVoices()) return wait(estimateMs(l.t, rate), sig);
  return new Promise<void>(res => {
    let done = false; const end = () => { if (!done) { done = true; clearInterval(i); res(); } }; const t0 = Date.now(), max = estimateMs(l.t, rate) * 2 + 4000;
    const i = setInterval(() => { if (sig.dead) end(); else if (Date.now() - t0 > max) { Speech.stop(); end(); } }, 80);
    const { voice, language, pitch } = pick(l.v); Speech.speak(l.t, { voice, language, pitch, rate, onDone: end, onStopped: end, onError: () => { setTimeout(end, 300); } });
  });
}
let current: { dead: boolean } | null = null;
export function stop() { if (current) current.dead = true; current = null; Speech.stop(); }
/** Renvoie true si la lecture est allée au bout. */
export async function play(lines: Line[], o: { rate?: number; from?: number; gap?: number; onLine?: (i: number) => void } = {}) {
  stop(); const sig = { dead: false }; current = sig; if (!voices) await loadVoices();
  for (let i = o.from ?? 0; i < lines.length; i++) { if (sig.dead) return false; o.onLine?.(i); await say(lines[i], o.rate ?? 1, sig); if (sig.dead) return false; await wait(o.gap ?? 450, sig); }
  return !sig.dead;
}
export async function pause(ms: number) { const sig = { dead: false }; current = sig; await wait(ms, sig); return !sig.dead; }
/** Parts 1 et 2 : « A. … », « B. … » */
export const spoken = (lines: Line[], part: number): Line[] => part > 2 ? lines : lines.map((l, i) => { const k = part === 1 ? i : i - 1; return k < 0 ? l : { ...l, t: `${'ABCD'[k]}. ${l.t}` }; });
