/* PUSH (OneSignal). El cliente solo pide permiso y avisa al servidor.
   El envío real lo hace la Edge Function "send-push" de Supabase, que guarda la REST API Key como secreto. */
import { ONESIGNAL, BACKEND } from '../../core/config.js';
import { getSession } from '../supabase/client.js';

/** Ejecuta algo cuando el SDK de OneSignal está cargado (si no carga, no pasa nada). */
export function withOneSignal(fn) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(fn);
}

/** Pide permiso para notificaciones push. Devuelve true si quedó permitido. */
export function requestPushPermission() {
    return new Promise((resolve) => {
        // Si el SDK no cargó (sin conexión, bloqueado), no esperamos para siempre.
        const timer = setTimeout(() => resolve(false), 8000);
        const done = (v) => { clearTimeout(timer); resolve(v); };
        withOneSignal(async (OneSignal) => {
            try {
                await OneSignal.Notifications.requestPermission();
                done(OneSignal.Notifications.permission === true);
            }
            catch {
                done(false);
            }
        });
    });
}

/** Envía un aviso a todos los usuarios suscritos. Solo funciona si el usuario es admin (lo valida el servidor). */
export async function sendPushToAll({ title, body, path }) {
    const s = getSession();
    if (!BACKEND.enabled || !s?.access)
        throw new Error('Necesitás iniciar sesión como admin para enviar la notificación push.');
    const res = await fetch(`${BACKEND.url}/functions/v1/send-push`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: BACKEND.anonKey, Authorization: `Bearer ${s.access}` },
        body: JSON.stringify({ title, body, url: new URL(path, location.origin).href, app_id: ONESIGNAL.appId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok)
        throw new Error(data.error || `No se pudo enviar la push (${res.status}).`);
    return data;
}
