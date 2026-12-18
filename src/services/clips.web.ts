/** Lecture des voix enregistrées dans un navigateur. Un seul élément audio : iOS n'autorise le son qu'après un premier appui, et pour cet élément-là. */
const BASE = location.protocol === 'file:' ? 'https://alexis-maugain.github.io/Cap-990/voix/' : new URL('voix/', document.baseURI).href;
const SILENCE = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
const el = new Audio(); el.preload = 'auto'; const files = new Map<string, Promise<string>>();
function load(key: string) {
  const hit = files.get(key); if (hit) return hit;
  const p = fetch(`${BASE}${key}.mp3`, { signal: AbortSignal.timeout(10000) }).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then(b => URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })));
  files.set(key, p); p.catch(() => files.delete(key));
  if (files.size > 60) { const [old, url] = files.entries().next().value!; files.delete(old); url.then(u => { if (el.src !== u) URL.revokeObjectURL(u); }).catch(() => {}); }
  return p;
}
export const prefetchClip = (key: string) => { load(key).catch(() => {}); };
const GESTURES = ['touchend', 'click', 'keydown'] as const;
const unlock = () => { if (!el.paused) return; el.src = SILENCE; el.play().then(() => GESTURES.forEach(g => removeEventListener(g, unlock, true)), () => {}); };
GESTURES.forEach(g => addEventListener(g, unlock, true));
export const stopClip = () => el.pause();
/** Vrai si la réplique a été lue (ou arrêtée exprès), faux si elle n'a pas pu l'être. */
export async function playClip(key: string, rate: number, sig: { dead: boolean }): Promise<boolean> {
  let url: string; try { url = await load(key); } catch { return sig.dead; } if (sig.dead) return true;
  return new Promise<boolean>(res => {
    const end = (ok: boolean) => { clearInterval(i); el.onended = el.onerror = null; res(ok); };
    let at = -1, still = 0; // une lecture figée plus de 5 secondes est abandonnée
    const i = setInterval(() => { if (sig.dead) { end(true); return; } still = el.currentTime === at ? still + 1 : 0; at = el.currentTime; if (still > 60) { el.pause(); end(false); } }, 80);
    el.onended = () => end(true); el.onerror = () => end(false); el.src = url; el.defaultPlaybackRate = el.playbackRate = rate; el.play().catch(() => end(sig.dead));
  });
}
