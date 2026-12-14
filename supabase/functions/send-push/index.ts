// EDGE FUNCTION: envía una notificación push a todos los suscritos (OneSignal).
// - Solo admins (se verifica el token del usuario y su rol en lsl2_profiles).
// - La REST API Key de OneSignal es un SECRETO del servidor: nunca va al cliente.
// Desplegar:  supabase functions deploy send-push
// Secreto:    supabase secrets set ONESIGNAL_REST_API_KEY=... ONESIGNAL_APP_ID=c7dc80b7-f255-45c8-aaf8-9ed4e90aeb4f
import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
  const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const ONE_KEY = Deno.env.get('ONESIGNAL_REST_API_KEY');
  const ONE_APP = Deno.env.get('ONESIGNAL_APP_ID');
  if (!ONE_KEY || !ONE_APP) return json({ error: 'Falta configurar OneSignal en el servidor.' }, 500);

  // 1) Quién llama: el token del usuario tiene que ser válido.
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Iniciá sesión para enviar notificaciones.' }, 401);
  const me = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: ANON, Authorization: `Bearer ${token}` } });
  if (!me.ok) return json({ error: 'Tu sesión venció. Volvé a iniciar sesión.' }, 401);
  const userId = (await me.json()).id as string;

  // 2) ¿Es admin? (se lee con la clave de servicio, no con datos que mande el cliente)
  const prof = await fetch(`${SUPABASE_URL}/rest/v1/lsl2_profiles?id=eq.${userId}&select=role`, {
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` },
  });
  const rows = prof.ok ? await prof.json() : [];
  if (rows[0]?.role !== 'admin') return json({ error: 'Solo los administradores pueden enviar notificaciones push.' }, 403);

  // 3) Datos del aviso, con límites.
  let input: { title?: string; body?: string; url?: string };
  try { input = await req.json(); } catch { return json({ error: 'Datos inválidos.' }, 400); }
  const title = String(input.title ?? '').trim().slice(0, 60);
  const body = String(input.body ?? '').trim().slice(0, 200);
  const url = String(input.url ?? '');
  if (!title) return json({ error: 'Falta el título.' }, 400);
  if (!/^https?:\/\//.test(url)) return json({ error: 'Enlace inválido.' }, 400);

  // 4) Envío a OneSignal a todos los suscritos.
  const res = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Key ${ONE_KEY}` },
    body: JSON.stringify({
      app_id: ONE_APP,
      included_segments: ['Subscribed Users'],
      headings: { es: title, en: title },
      contents: { es: body || title, en: body || title },
      url,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.errors) return json({ error: `OneSignal rechazó el envío: ${JSON.stringify(data.errors ?? data)}` }, 502);
  return json({ ok: true, recipients: data.recipients ?? 0, id: data.id });
});
