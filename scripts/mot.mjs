/** Un mot isolé sonne mal : on le fait dire après une phrase d'annonce, puis on garde ce qui suit la pause. */
const LEAD = ['Listen to the next word. ', 'Here is another word for you. ', 'Now say this word after me. ', 'Please listen carefully. '];
export async function sayWord(tts, voice, t, lead = LEAD) {
  for (const l of lead) for (const speed of [.92, .85]) {
    const a = await tts.generate(l + t[0].toUpperCase() + t.slice(1) + '.', { voice, speed }), x = a.audio, r = a.sampling_rate, w = Math.round(r * .01), e = [];
    for (let i = 0; i + w < x.length; i += w) { let s = 0; for (let j = 0; j < w; j++) s += x[i + j] ** 2; e.push(Math.sqrt(s / w)); }
    const top = Math.max(...e), quiet = top * .025; let end = e.length - 1; while (end > 0 && e[end] < quiet) end--;
    let cut = -1, run = 0; for (let i = end; i > 0; i--) { if (e[i] < quiet) { run++; continue; } if (run >= 14) { cut = i + run; break; } run = 0; }
    const len = (end - cut) / 100, before = cut / 100; if (cut < 0 || before < .9 || len < .22 || len > .55 + t.length * .09) continue;
    return { audio: x.slice(Math.max(0, (cut - 5) * w), Math.min(x.length, (end + 14) * w)), rate: r, lead: l };
  }
  return null;
}
