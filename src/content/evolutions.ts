import type { Slot2 } from '../types';

/** Une évolution = 50 points. Pour en ajouter une : une ligne à la fin de EVOLUTIONS.
 *  shape : 1 à 5 (silhouette de la coquille), palette : clé de PALETTES, gift : accessoire offert. */
export type Evolution = { name: string; line: string; shape: 1 | 2 | 3 | 4 | 5; palette: string; scale: number; gift?: string; news: string };
export type Palette = { shell: string; fill: string; line: string; body: string; dark: string };
export const PALETTES: Record<string, Palette> = {
  sable: { shell: '#FBF3E4', fill: '#EC6A45', line: '#7C2F1B', body: '#F6C9A0', dark: '#DE9C6C' },
  rose: { shell: '#FFF0EE', fill: '#F08A9B', line: '#8A2F48', body: '#FFD3CC', dark: '#EFA29C' },
  lagon: { shell: '#EAFBFA', fill: '#22A6A0', line: '#0F4F55', body: '#A9E4DC', dark: '#68BFB8' },
  soleil: { shell: '#FFF8DC', fill: '#F2A922', line: '#7A4508', body: '#FFDF9E', dark: '#EDB65C' },
  foret: { shell: '#F1F7E4', fill: '#5B9A42', line: '#244B1D', body: '#CFE5AE', dark: '#97BF73' },
  azur: { shell: '#EAF3FF', fill: '#3A7BD9', line: '#15366F', body: '#B5D3F7', dark: '#7FABE3' },
  prune: { shell: '#F8EEFB', fill: '#9348B5', line: '#43205A', body: '#E0BFEA', dark: '#BB8CCB' },
  braise: { shell: '#FFE9D6', fill: '#D13B22', line: '#5E160C', body: '#FFB48A', dark: '#EA8357' },
  nuit: { shell: '#D4DBF5', fill: '#4257B8', line: '#131C4A', body: '#9DAEE6', dark: '#6F83C9' },
  aurore: { shell: '#E9FFF4', fill: '#E85C9C', line: '#3C2260', body: '#9FE8CF', dark: '#62C3AE' },
  or: { shell: '#FFF6CF', fill: '#D99A12', line: '#5C3B05', body: '#FFE08A', dark: '#E0B13F' },
  cosmos: { shell: '#2C2F66', fill: '#F3C64F', line: '#0A0D2E', body: '#8E86DD', dark: '#6259B8' },
};
export const EVOLUTIONS: Evolution[] = [
  { name: 'Goutte', line: 'À peine une chambre. Tout à entendre.', shape: 1, palette: 'sable', scale: .84, news: 'Forme de départ' },
  { name: 'Perle', line: 'Ses joues rosissent : les premiers mots restent.', shape: 1, palette: 'rose', scale: .88, news: 'Nouvelles couleurs rosées' },
  { name: 'Coquille', line: 'Sa coquille s’enroule, ses tentacules poussent.', shape: 2, palette: 'sable', scale: .9, gift: 'foulard', news: 'Coquille plus grande et foulard' },
  { name: 'Mousse', line: 'Embarqué ! Il apprend les ficelles du bord.', shape: 2, palette: 'azur', scale: .92, gift: 'bonnet', news: 'Bonnet de marin, robe azur' },
  { name: 'Lagon', line: 'Il nage en eau claire, les phrases aussi.', shape: 2, palette: 'lagon', scale: .94, gift: 'bulles', news: 'Couleurs du lagon et bulles' },
  { name: 'Spirale', line: 'Il remonte vers la lumière.', shape: 3, palette: 'soleil', scale: .95, news: 'Coquille en spirale, reflet et robe solaire' },
  { name: 'Écolier', line: 'Il ne lit plus mot à mot : il comprend.', shape: 3, palette: 'prune', scale: .96, gift: 'lunettes', news: 'Lunettes rondes, robe prune' },
  { name: 'Explorateur', line: 'Chaque texte est une île à découvrir.', shape: 3, palette: 'foret', scale: .97, gift: 'longuevue', news: 'Longue-vue, robe forêt' },
  { name: 'Vigie', line: 'Il repère les pièges avant qu’ils ne se referment.', shape: 4, palette: 'braise', scale: .98, news: 'Épines sur la coquille, robe de braise' },
  { name: 'Pilote', line: 'Les accents ne le font plus chavirer.', shape: 4, palette: 'azur', scale: .99, gift: 'casque', news: 'Casque audio' },
  { name: 'Capitaine', line: 'Mille points. Il tient la barre.', shape: 4, palette: 'nuit', scale: 1, gift: 'casquette', news: 'Casquette de capitaine, robe de nuit' },
  { name: 'Négociant', line: 'Réunions, contrats, factures : il parle affaires.', shape: 4, palette: 'lagon', scale: 1, gift: 'cravate', news: 'Cravate de bureau' },
  { name: 'Phare', line: 'Il éclaire ceux qui commencent.', shape: 5, palette: 'soleil', scale: 1.01, gift: 'rayons', news: 'Septième tentacule et rayons de lumière' },
  { name: 'Poète', line: 'Les expressions lui viennent sans y penser.', shape: 5, palette: 'rose', scale: 1.02, gift: 'plume', news: 'Plume d’écrivain, robe rose' },
  { name: 'Aurore', line: 'Même la nuit se colore sur son passage.', shape: 5, palette: 'aurore', scale: 1.03, gift: 'noeud', news: 'Robe d’aurore et nœud papillon' },
  { name: 'Savant', line: 'Les règles ? Il les explique aux autres.', shape: 5, palette: 'prune', scale: 1.04, gift: 'toque', news: 'Toque de diplômé' },
  { name: 'Amiral', line: 'Toute la flotte suit son cap.', shape: 5, palette: 'nuit', scale: 1.05, gift: 'medaille', news: 'Médaille d’amiral' },
  { name: 'Volcan', line: 'Une énergie que rien n’éteint.', shape: 5, palette: 'braise', scale: 1.06, gift: 'visiere', news: 'Lunettes de soleil' },
  { name: 'Couronné', line: 'Sept chambres et une couronne.', shape: 5, palette: 'or', scale: 1.07, gift: 'couronne', news: 'Couronne et robe dorée' },
  { name: 'Cosmos', line: 'La mer ne lui suffit plus.', shape: 5, palette: 'cosmos', scale: 1.08, gift: 'etoiles', news: 'Robe cosmique et étoiles en orbite' },
  { name: 'Légende', line: 'On raconte son voyage dans tous les ports.', shape: 5, palette: 'or', scale: 1.1, gift: 'sceptre', news: 'Sceptre doré' },
];
const CYCLE = ['aurore', 'cosmos', 'lagon', 'braise', 'prune', 'azur', 'or', 'foret', 'rose', 'nuit'];
/** Au-delà de la liste, les évolutions continuent : nouvelle robe et une étoile de plus sur la coquille. */
export function evolution(i: number): Evolution & { stars: number } {
  const e = EVOLUTIONS[Math.max(0, i)]; if (e) return { ...e, stars: 0 };
  const k = i - EVOLUTIONS.length + 1, last = EVOLUTIONS[EVOLUTIONS.length - 1];
  return { ...last, name: `Légende ${k + 1}`, line: 'Son voyage continue, et le vôtre aussi.', palette: CYCLE[(k - 1) % CYCLE.length], gift: undefined, stars: k, news: `Nouvelle robe et ${k} étoile${k > 1 ? 's' : ''} sur la coquille` };
}

/** Accessoires. evo : offert par l'évolution ; badge : offert par un succès (voir BADGES). */
export type Accessory = { id: string; name: string; slot: Slot2; badge?: string };
export const ACCESSORIES: Accessory[] = [
  { id: 'bonnet', name: 'Bonnet de marin', slot: 'hat' }, { id: 'casque', name: 'Casque audio', slot: 'hat' }, { id: 'casquette', name: 'Casquette de capitaine', slot: 'hat' }, { id: 'toque', name: 'Toque de diplômé', slot: 'hat' }, { id: 'couronne', name: 'Couronne', slot: 'hat' },
  { id: 'lunettes', name: 'Lunettes rondes', slot: 'eyes' }, { id: 'visiere', name: 'Lunettes de soleil', slot: 'eyes' }, { id: 'lunettes3d', name: 'Lunettes 3D', slot: 'eyes', badge: 'vid10' },
  { id: 'foulard', name: 'Foulard', slot: 'neck' }, { id: 'cravate', name: 'Cravate', slot: 'neck' }, { id: 'noeud', name: 'Nœud papillon', slot: 'neck' }, { id: 'medaille', name: 'Médaille', slot: 'neck' },
  { id: 'longuevue', name: 'Longue-vue', slot: 'hand' }, { id: 'plume', name: 'Plume', slot: 'hand' }, { id: 'sceptre', name: 'Sceptre doré', slot: 'hand' }, { id: 'popcorn', name: 'Pop-corn', slot: 'hand', badge: 'vid1' }, { id: 'livre', name: 'Livre de mots', slot: 'hand', badge: 'w100' },
  { id: 'bulles', name: 'Bulles', slot: 'aura' }, { id: 'rayons', name: 'Rayons de lumière', slot: 'aura' }, { id: 'etoiles', name: 'Étoiles en orbite', slot: 'aura' },
];
export const accessory = (id?: string | null) => ACCESSORIES.find(a => a.id === id);
export type Wear = Partial<Record<Slot2, string | null>>;
/** Tenue automatique à une évolution donnée : le dernier accessoire offert pour chaque emplacement. */
export function wearAt(i: number): Wear { const w: Wear = {}; EVOLUTIONS.slice(0, i + 1).forEach(e => { const a = accessory(e.gift); if (a) w[a.slot] = a.id; }); return w; }
export const owned = (i: number, badges: string[]) => ACCESSORIES.filter(a => a.badge ? badges.includes(a.badge) : EVOLUTIONS.slice(0, i + 1).some(e => e.gift === a.id));
export const unlockHint = (a: Accessory) => { const k = EVOLUTIONS.findIndex(e => e.gift === a.id); return k < 0 ? '' : `${500 + k * 50} points`; };
