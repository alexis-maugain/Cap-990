// Fabrique les voix (un MP3 par réplique) avec Kokoro, modèle libre sous licence Apache 2.0.
// Ne refait que ce qui manque.  npm install --no-save kokoro-js && npm run voix   (ffmpeg requis)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { sayWord } from './mot.mjs';
import { allLines, clipKey } from '../src/engine/voice.ts';
const lib = process.env.KOKORO ? pathToFileURL(process.env.KOKORO).href : 'kokoro-js'; const { KokoroTTS } = await import(lib);
// Kokoro n'a ni accent canadien ni australien : ces rôles prennent d'autres voix américaines et britanniques.
export const CAST = { 'us-f': 'af_heart', 'us-m': 'am_michael', 'ca-f': 'af_bella', 'ca-m': 'am_fenrir', 'gb-f': 'bf_emma', 'gb-m': 'bm_george', 'au-f': 'bf_isabella', 'au-m': 'bm_fable' };
const dir = 'public/voix', only = process.argv.slice(2), want = allLines(), keys = new Set(want.map(clipKey)); fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.endsWith('.mp3') && !keys.has(f.slice(0, -4))) fs.unlinkSync(path.join(dir, f));
const todo = want.filter(l => only.length ? only.includes(clipKey(l)) : !fs.existsSync(path.join(dir, clipKey(l) + '.mp3')));
const clean = t => t.replace(/\bresume\b/g, 'résumé').replace(/» «/g, ' ').replace(/[«»“”]/g, '').replace(/[’‘]/g, "'").replace(/\s*[—–]\s*/g, ', ').replace(/…/g, '...').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
/** Le modèle coupe les textes trop longs : on lui donne des groupes de phrases. La lettre d'une réponse est dite à part. */
function pieces(t) {
  const m = t.match(/^([ABCD])\. (.+)$/s), out = m ? [{ A: 'A.', B: 'Bee.', C: 'See.', D: 'Dee.' }[m[1]]] : []; let cur = '';
  for (const s of (m ? m[2] : t).match(/(?:Mr\.|Ms\.|Mrs\.|Dr\.|[AP]\.M\.|\d\.\d|[^.!?])+(?:[.!?]+["']?|$)\s*/g) ?? [t]) { if (cur && (cur + s).length > 220) { out.push(cur.trim()); cur = ''; } cur += s; }
  if (cur.trim()) out.push(cur.trim()); return out;
}
/** Enlève le silence des bords, garde une courte respiration. */
function trim(x, rate) { let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < .006) a++; while (b > a && Math.abs(x[b]) < .006) b--; return x.slice(Math.max(0, a - rate * .04), Math.min(x.length, b + rate * .12)); }
if (todo.length) {
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' }); const t0 = Date.now();
  for (const [i, l] of todo.entries()) {
    const parts = []; let rate = 24000; const word = l.t.split(/\s+/).length <= 2 ? await sayWord(tts, CAST[l.v], clean(l.t).replace(/[,.!?]$/, '')) : null;
    if (word) { parts.push(word.audio); rate = word.rate; } else for (const p of pieces(clean(l.t))) { const a = await tts.generate(p, { voice: CAST[l.v], speed: 1 }); rate = a.sampling_rate; if (parts.length) parts.push(new Float32Array(rate * .22)); parts.push(trim(a.audio, rate)); }
    const pcm = Buffer.concat(parts.map(p => Buffer.from(p.buffer, p.byteOffset, p.byteLength)));
    const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', path.join(dir, clipKey(l) + '.mp3')], { input: pcm }); if (r.status) throw new Error(String(r.stderr));
    if (i % 50 === 49) console.log(`${i + 1} / ${todo.length}, ${Math.round((Date.now() - t0) / 1000)} s`);
  }
}
// l'application installée embarque les fichiers : il lui faut une liste écrite en toutes lettres
fs.writeFileSync('src/services/clips.map.ts', `// Fabriqué par npm run voix. Ne pas modifier à la main.\nexport const CLIPS: Record<string, number> = {\n${[...keys].sort().map(k => `  '${k}': require('../../public/voix/${k}.mp3'),`).join('\n')}\n};\n`);
console.log(`${want.length} répliques, ${todo.length} fabriquées.`);
