import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Group } from '../types';
import { Data, initial, useApp } from '../store';
import { addGroups } from '../content';
import { estimate, skills } from '../engine/score';
import { endurance } from '../engine/endurance';
import { upgrade } from '../engine/migrate';
import { combine } from './merge';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL, key = process.env.EXPO_PUBLIC_SUPABASE_KEY;
export const cloudReady = !!(url && key);
/** Le coach IA demande en plus la fonction serveur « coach » : à activer seulement une fois déployée. */
export const coachReady = cloudReady && process.env.EXPO_PUBLIC_COACH === '1';
const OWNER = 'cap990-owner'; // compte auquel appartiennent les données de cet appareil
/** La session peut dépasser 2 Ko, limite du trousseau : on la découpe. */
const secure = { 
  async getItem(k: string) { const n = Number(await SecureStore.getItemAsync(k + '_n')); if (!n) return null; let s = ''; for (let i = 0; i < n; i++) s += await SecureStore.getItemAsync(`${k}_${i}`) ?? ''; return s; },
  async setItem(k: string, v: string) { const n = Math.ceil(v.length / 1800); for (let i = 0; i < n; i++) await SecureStore.setItemAsync(`${k}_${i}`, v.slice(i * 1800, (i + 1) * 1800)); await SecureStore.setItemAsync(k + '_n', String(n)); },
  async removeItem(k: string) { const n = Number(await SecureStore.getItemAsync(k + '_n')); for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${k}_${i}`); await SecureStore.deleteItemAsync(k + '_n'); },
};
export const sb: SupabaseClient | null = cloudReady ? createClient(url!, key!, { auth: { storage: Platform.OS === 'web' ? AsyncStorage : secure, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null;
const snapshot = (s: Data): Data => JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k, v]) => typeof v !== 'function' && k !== 'draft')))) as Data;

export async function sync() {
  if (!sb) return false; const { data: u } = await sb.auth.getSession(); if (!u.session) return false; const id = u.session.user.id;
  const { data, error } = await sb.from('user_state').select('data').eq('user_id', id).maybeSingle(); if (error) throw error;
  const owner = await AsyncStorage.getItem(OWNER), local = useApp.getState(), draft = owner && owner !== id ? null : local.draft;
  useApp.getState().replace({ ...combine(snapshot(local), data?.data ? upgrade(data.data as Data) as Data : null, owner, id, initial()), draft }); await AsyncStorage.setItem(OWNER, id);
  const r = await sb.from('user_state').upsert({ user_id: id, data: snapshot(useApp.getState()), updated_at: new Date().toISOString() }); if (r.error) throw r.error; return true;
}
let t: ReturnType<typeof setTimeout> | undefined; export const syncSoon = () => { clearTimeout(t); t = setTimeout(() => sync().catch(() => {}), 4000); };
export async function signIn(email: string, password: string, create: boolean) {
  if (!sb) throw new Error('Serveur non configuré'); const r = create ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
  if (r.error) throw r.error; if (!r.data.session) return 'confirm' as const; await sync(); return 'ok' as const;
}
export const signOut = () => sb?.auth.signOut();
export async function deleteAccount() { if (!sb) return; const r = await sb.rpc('delete_my_account'); if (r.error) throw r.error; await sb.auth.signOut({ scope: 'local' }); await AsyncStorage.removeItem(OWNER); }
/** Nouvelles questions générées puis vérifiées côté serveur. */
export async function loadVerifiedItems() { if (!sb) return; const { data } = await sb.from('items').select('payload').eq('status', 'verified').limit(1000); if (data?.length) addGroups(data.map(x => x.payload as Group)); }
export async function askCoach(question: string): Promise<string> {
  if (!sb) throw new Error('Serveur non configuré'); const d = useApp.getState(), e = estimate(d.attempts, d.known); const causes: Record<string, number> = {}; d.attempts.slice(-200).forEach(a => { if (a.cause) causes[a.cause] = (causes[a.cause] ?? 0) + 1; });
  const r = await sb.functions.invoke('coach', { body: { question, profile: { examDate: d.plan.examDate, slots: d.plan.slots, estimate: { L: e.L, R: e.R, margin: e.margin }, parts: e.parts, skills: skills(d.attempts).map(({ skill, p, n, state }) => ({ skill, p: +p.toFixed(2), n: +n.toFixed(1), state })), causes, endurance: endurance(d.sessions), exams: d.exams.slice(-4).map(x => ({ L: x.L, R: x.R, kind: x.kind })) } } });
  if (r.error) throw r.error; return r.data.text;
}
