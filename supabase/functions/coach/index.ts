import { admin, ask, cors, json, user } from '../_shared/util.ts';
const SYS = `Tu es le coach TOEIC Listening & Reading de l'application Cap 990. Tu réponds en français, en vouvoyant, en moins de 160 mots, sans titres ni listes longues.
Appuie-toi uniquement sur le profil chiffré fourni. Cite les chiffres utiles, explique pourquoi ton conseil rapporte des points, termine par une action faisable aujourd'hui dans l'application.
Les scores sont des estimations, jamais des scores officiels. Si les données sont trop minces (n faible), dis-le. Reste sur le TOEIC : décline poliment le reste. Ne culpabilise jamais.`;
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const u = await user(req); if (!u) return json({ error: 'auth' }, 401);
  const { question, profile } = await req.json(); if (typeof question !== 'string' || question.length > 800 || JSON.stringify(profile ?? {}).length > 12000) return json({ error: 'format' }, 400);
  const { data: ok } = await admin().rpc('use_coach', { uid: u.id }); if (!ok) return json({ text: 'Vous avez posé 30 questions aujourd’hui. Le coach reprend demain ; votre séance, elle, est prête.' });
  try { return json({ text: await ask(SYS, `<profil>${JSON.stringify(profile)}</profil>\n<question>${question}</question>`) }); } catch (e) { console.error(e); return json({ error: 'coach' }, 502); }
});
