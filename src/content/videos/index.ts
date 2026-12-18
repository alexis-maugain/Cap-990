import type { Theme, Video, Word } from '../../types';
import { TED } from './ted';
import { TEDED } from './teded';
import { VOA } from './voa';

/** Ajouter une vidéo : une entrée dans voa.ts, ted.ts ou teded.ts (ou un nouveau fichier ajouté ici).
 *  Ne garder que des vidéos publiées par leur chaîne officielle et dont l'intégration est autorisée. */
export const VIDEOS: Video[] = [...VOA, ...TED, ...TEDED];
export const VIDEO: Record<string, Video> = Object.fromEntries(VIDEOS.map(v => [v.id, v]));
export const VIDEO_WORDS: Word[] = VIDEOS.flatMap(v => v.words);
export const THEMES: { id: Theme; name: string }[] = [
  { id: 'gaming', name: 'Gaming' }, { id: 'voyage', name: 'Voyage' }, { id: 'mode', name: 'Mode' }, { id: 'design', name: 'Design' }, { id: 'tech', name: 'Technologie' }, { id: 'cinema', name: 'Cinéma' },
  { id: 'musique', name: 'Musique' }, { id: 'sport', name: 'Sport' }, { id: 'cuisine', name: 'Cuisine' }, { id: 'auto', name: 'Automobile' }, { id: 'business', name: 'Business' }, { id: 'marketing', name: 'Marketing' },
  { id: 'archi', name: 'Architecture' }, { id: 'photo', name: 'Photographie' }, { id: 'espace', name: 'Science et espace' }, { id: 'histoire', name: 'Histoire' }, { id: 'societe', name: 'Société' }, { id: 'nature', name: 'Nature et animaux' },
  { id: 'dev', name: 'Développement personnel' }, { id: 'humour', name: 'Humour' }, { id: 'art', name: 'Art' }, { id: 'eco', name: 'Économie' }, { id: 'ia', name: 'Intelligence artificielle' }, { id: 'culture', name: 'Actualité culturelle' },
];
export const themeName = (t: Theme) => THEMES.find(x => x.id === t)!.name;
export const thumb = (v: Video) => `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
export const watchUrl = (v: Video) => `https://www.youtube.com/watch?v=${v.id}`;
export const minutesOf = (v: Video) => `${Math.floor(v.secs / 60)} min ${String(v.secs % 60).padStart(2, '0')}`;
