import { Platform } from 'react-native';
import * as N from 'expo-notifications';
import type { Data } from '../store';
import { toNext } from '../engine/points';
import { evolution } from '../content/evolutions';

if (Platform.OS !== 'web') N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
export async function askPermission() { if (Platform.OS === 'web') return false; const p = await N.getPermissionsAsync(); if (p.granted) return true; return (await N.requestPermissionsAsync()).granted; }

const hm = (t: string, minus = 0) => { const [h, m] = t.split(':').map(Number); const x = (h * 60 + m - minus + 1440) % 1440; return { hour: Math.floor(x / 60), minute: x % 60 }; };
/** Reprogramme tous les rappels. Appelé après chaque séance et chaque changement de réglage. */
export async function reschedule(d: Data) {
  if (Platform.OS === 'web') return; const p = await N.getPermissionsAsync(); if (!p.granted) return;
  if (Platform.OS === 'android') await N.setNotificationChannelAsync('default', { name: 'Rappels', importance: N.AndroidImportance.DEFAULT });
  await N.cancelAllScheduledNotificationsAsync(); const who = d.name ? `${d.name}, ` : '';
  const weekly = (wd: number, t: { hour: number; minute: number }, title: string, body: string) => N.scheduleNotificationAsync({ content: { title, body }, trigger: { type: N.SchedulableTriggerInputTypes.WEEKLY, weekday: wd + 1, ...t, channelId: 'default' } });
  const next = toNext(d.points);
  if (d.notif.session) for (const s of d.plan.slots) for (const wd of d.plan.days) if (wd !== d.plan.examDay)
    await weekly(wd, hm(s.time, 5), s.focus === 'listening' ? 'Écouteurs prêts ?' : 'Votre séance est prête', `${who}${s.minutes} minutes de ${s.focus === 'mixte' ? 'travail ciblé' : s.focus === 'listening' ? 'Listening' : 'Reading'} vous attendent.`);
  if (d.notif.exam) await weekly(d.plan.examDay, { hour: 9, minute: 30 }, 'Examen blanc de la semaine', 'Deux heures au calme, et vous saurez exactement où vous en êtes.');
  if (d.notif.cards) { const due = Object.values(d.cards).filter(x => x.reps && x.due < Date.now() + 864e5).length; if (due) await N.scheduleNotificationAsync({ content: { title: `${due} fiches à revoir`, body: 'Quelques minutes maintenant, et elles tiendront jusqu’à l’examen.' }, trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 20 * 3600, channelId: 'default' } }); }
  if (d.notif.progress && next.pct >= .6) await N.scheduleNotificationAsync({ content: { title: `Nilo approche de sa forme ${evolution(next.evolution + 1).name}`, body: `Plus que ${next.left} points avant sa prochaine évolution.` }, trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 44 * 3600, channelId: 'default' } });
}
