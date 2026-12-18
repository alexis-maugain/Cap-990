import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
export type VideoProps = { id: string; title: string; clip?: [number, number]; onEnd?: () => void };
/** Lecteur officiel YouTube intégré. La fin est signalée par l'API du lecteur (postMessage). */
export function VideoPlayer({ id, title, clip, onEnd }: VideoProps) {
  const frame = useRef<HTMLIFrameElement>(null), end = useRef(onEnd); end.current = onEnd;
  useEffect(() => {
    let fired = false;
    const h = (m: MessageEvent) => { if (m.source !== frame.current?.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(m.origin)) return; try { const d = JSON.parse(m.data); const st = d.event === 'onStateChange' ? d.info : d.info?.playerState; if (st === 0 && !fired) { fired = true; end.current?.(); } else if (st === 1) fired = false; } catch { /* message sans rapport */ } };
    window.addEventListener('message', h); return () => window.removeEventListener('message', h);
  }, []);
  // le lecteur n'envoie ses états qu'après ce message ; il peut démarrer après l'événement load
  const listen = () => { let n = 0; const i = setInterval(() => { frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); if (++n > 8) clearInterval(i); }, 400); };
  const q = new URLSearchParams({ enablejsapi: '1', rel: '0', playsinline: '1', cc_lang_pref: 'en', cc_load_policy: '1', hl: 'fr', ...(/^http/.test(location.origin) ? { origin: location.origin } : {}), ...(clip ? { start: String(clip[0]), end: String(clip[1]), autoplay: '1' } : {}) });
  return <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 18, overflow: 'hidden', backgroundColor: '#0E1A3C' }}>{React.createElement('iframe', { key: clip?.join() ?? 'all', ref: frame, title, src: `https://www.youtube-nocookie.com/embed/${id}?${q}`, onLoad: listen, allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin', style: { border: 0, width: '100%', height: '100%' } })}</View>;
}
