import { createClient } from 'npm:@supabase/supabase-js@2';
export const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Content-Type': 'application/json' };
export const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: cors });
export const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
export async function user(req: Request) { const t = req.headers.get('Authorization')?.replace('Bearer ', ''); if (!t) return null; const { data } = await admin().auth.getUser(t); return data.user; }
export async function ask(system: string, content: string, max_tokens = 1200) {
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: Deno.env.get('CLAUDE_MODEL') ?? 'claude-sonnet-5-5', max_tokens, system, messages: [{ role: 'user', content }] }) });
  if (!r.ok) throw new Error(`Claude ${r.status}`); const d = await r.json(); return d.content.filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('') as string;
}
export const parse = (t: string) => JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
