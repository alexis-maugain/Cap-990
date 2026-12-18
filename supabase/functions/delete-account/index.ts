import { admin, cors, json, user } from '../_shared/util.ts';
Deno.serve(async req => { if (req.method === 'OPTIONS') return new Response('ok', { headers: cors }); const u = await user(req); if (!u) return json({ error: 'auth' }, 401); const { error } = await admin().auth.admin.deleteUser(u.id); return error ? json({ error: error.message }, 500) : json({ ok: true }); });
