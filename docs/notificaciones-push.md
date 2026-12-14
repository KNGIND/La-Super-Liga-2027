# Notificaciones push (OneSignal)

## Qué hace
- El admin, desde Partido → ⋮ → **Agregar notificación push**, elige un evento del partido, escribe título y resumen y envía.
- El aviso se guarda en la tabla de avisos (lo ven todos dentro de la app) y se envía por OneSignal a los celulares suscritos, incluso con la app cerrada.
- Para recibir push, el usuario toca el botón de permiso de notificaciones de la app (Perfil / Notificaciones).

## Piezas
| Parte | Archivo | Dónde corre |
|---|---|---|
| App ID (público) | `src/core/config.js`, `index.html` | navegador |
| SDK y service worker | `index.html`, `sw.js` (`importScripts` de OneSignal) | navegador |
| Pedir permiso | `src/services/push/index.js` | navegador |
| Envío | `supabase/functions/send-push/index.ts` | servidor Supabase |
| REST API Key | secreto `ONESIGNAL_REST_API_KEY` | servidor Supabase |

La REST API Key **nunca** va al código, a un ZIP ni al chat.

## Puesta en marcha (una vez)
1. En OneSignal, Settings → Platforms → Web Push: la URL del sitio en Vercel debe estar configurada.
2. En Supabase, cargar los secretos:
   `supabase secrets set ONESIGNAL_REST_API_KEY=<clave> ONESIGNAL_APP_ID=c7dc80b7-f255-45c8-aaf8-9ed4e90aeb4f`
3. Desplegar la función: `supabase functions deploy send-push`
4. Subir la app (versión 2027.10.0 o superior).
5. Probar: entrar como admin, tocar el permiso de notificaciones desde otro celular, y enviar un aviso de prueba.

## Limitaciones
- **iPhone:** las push web solo llegan si la app está agregada a la pantalla de inicio (iOS 16.4 o superior).
- **APK de Android:** las push con la app cerrada en el APK necesitan además Firebase (FCM). No está incluido.
- Solo llegan a quienes dieron permiso (`Subscribed Users`).
- El envío requiere conexión con Supabase; sin ella el aviso no se envía.

## Verificar
- Si la push falla, la app muestra el motivo exacto (clave mal cargada, usuario sin rol admin, etc.).
- En OneSignal → Messages aparece cada envío con su cantidad de destinatarios.
