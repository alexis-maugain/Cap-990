import React from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
export type VideoProps = { id: string; title: string; clip?: [number, number]; onEnd?: () => void };
const ORIGIN = 'https://fr.cap990.app';
/** Lecteur officiel YouTube dans une WebView. La page locale prévient l'app quand la vidéo est terminée. */
export function VideoPlayer({ id, clip, onEnd }: VideoProps) {
  const vars = JSON.stringify({ rel: 0, playsinline: 1, cc_lang_pref: 'en', cc_load_policy: 1, origin: ORIGIN, ...(clip ? { start: clip[0], end: clip[1], autoplay: 1 } : {}) });
  const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin"><style>html,body,#p{margin:0;width:100%;height:100%;background:#0E1A3C}</style></head><body><div id="p"></div><script src="https://www.youtube.com/iframe_api"></script><script>function onYouTubeIframeAPIReady(){new YT.Player('p',{width:'100%',height:'100%',videoId:'${id}',playerVars:${vars},events:{onStateChange:function(e){if(e.data===0)window.ReactNativeWebView.postMessage('end')}}})}</script></body></html>`;
  return <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 18, overflow: 'hidden', backgroundColor: '#0E1A3C' }}><WebView key={clip?.join() ?? 'all'} source={{ html, baseUrl: ORIGIN }} originWhitelist={['*']} allowsInlineMediaPlayback allowsFullscreenVideo mediaPlaybackRequiresUserAction={!clip} onMessage={m => { if (m.nativeEvent.data === 'end') onEnd?.(); }} style={{ flex: 1, backgroundColor: '#0E1A3C' }} /></View>;
}
