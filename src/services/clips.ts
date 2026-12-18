import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { CLIPS } from './clips.map';
/** Lecture des voix enregistrées dans l'application installée : les fichiers sont dans l'application, aucune connexion n'est nécessaire. */
let player: AudioPlayer | null = null; const mode = setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
export const prefetchClip = (_key: string) => {};
export const stopClip = () => { try { player?.pause(); } catch { /* déjà libéré */ } };
/** Vrai si la réplique a été lue (ou arrêtée exprès), faux si elle n'a pas pu l'être. */
export async function playClip(key: string, rate: number, sig: { dead: boolean }): Promise<boolean> {
  const src = CLIPS[key]; if (!src) return false; await mode; if (sig.dead) return true;
  return new Promise<boolean>(res => {
    let p: AudioPlayer; try { p = createAudioPlayer(src, { updateInterval: 100 }); } catch { res(false); return; } player = p;
    let closed = false; const end = (ok: boolean) => { if (closed) return; closed = true; clearInterval(i); sub.remove(); if (player === p) player = null; try { p.pause(); p.remove(); } catch { /* déjà libéré */ } res(ok); };
    let at = -1, still = 0; const i = setInterval(() => { if (sig.dead) { end(true); return; } still = p.currentTime === at ? still + 1 : 0; at = p.currentTime; if (still > 60) end(false); }, 80);
    const sub = p.addListener('playbackStatusUpdate', s => { if (s.didJustFinish) end(true); });
    p.setPlaybackRate(rate, 'high'); p.play();
  });
}
