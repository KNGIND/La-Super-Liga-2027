/* RIVE (animaciones interactivas) — solo en perfil Rendimiento Muy alto y solo si existe el archivo .riv.
   Ciclo de vida (para no gastar CPU ni batería):
   - No descarga nada hasta que el elemento se ve en pantalla (IntersectionObserver).
   - Se pausa cuando sale de pantalla o la app pasa a segundo plano, y se reanuda al volver.
   - Se destruye (cleanup + canvas) al salir de la pantalla, y también si su contenedor deja de existir.
   Usa @rive-app/canvas-lite desde jsDelivr (import dinámico). Poné los archivos en public/rive/ (ej. hero.riv).
   Este proyecto NO trae archivos .riv: hay que crearlos en https://rive.app y exportarlos.
   Uso:  const rive = attachRive(el, 'hero.riv', { stateMachine: 'State Machine 1' });  …  rive.stop();  */
import { EXPERIMENTAL } from '../../core/config.js';
import { bus } from '../../core/events.js';
import { effectivePerf, reducedMotion } from '../../core/prefs.js';
const RIVE_CDN = 'https://cdn.jsdelivr.net/npm/@rive-app/canvas-lite@2.21.0/+esm';
const live = new Set();
// Red de seguridad: al cambiar de pantalla se libera cualquier animación cuyo contenedor ya no esté en el documento.
bus.on('route', () => live.forEach((h) => h.orphan() && h.stop()));
const none = () => ({ stop() { }, rehost() { }, orphan: () => false });
export function attachRive(host, file, o = {}) {
    if (!host || !EXPERIMENTAL.rive || effectivePerf() !== 'very-high' || reducedMotion() || !('IntersectionObserver' in window))
        return none();
    let rive = null, canvas = null, visible = false, tried = false, dead = false;
    const run = () => visible && !document.hidden;
    const sync = () => { if (rive) run() ? rive.play() : rive.pause(); };
    const load = async () => {
        try {
            const src = `./rive/${file}`;
            if (!(await fetch(src, { method: 'HEAD' })).ok || dead)
                return; // no hay archivo: no se muestra nada
            const mod = await import(RIVE_CDN);
            if (dead)
                return;
            canvas = document.createElement('canvas');
            canvas.width = canvas.height = Math.round(220 * Math.min(devicePixelRatio || 1, 2)); // el contenedor mide 220 px
            host.appendChild(canvas);
            rive = new mod.Rive({ src, canvas, autoplay: run() && (o.autoplay ?? true), stateMachines: o.stateMachine, onLoadError: () => handle.stop() });
        }
        catch { /* paquete no disponible o error de carga: la app sigue igual */ }
    };
    const io = new IntersectionObserver(([e]) => {
        if (!host.isConnected)
            return handle.stop();
        visible = e.isIntersecting;
        if (visible && !rive && !tried) {
            tried = true;
            void load();
        }
        else
            sync();
    }, { threshold: 0.1 });
    const handle = {
        orphan: () => !dead && !host.isConnected,
        /** La pantalla se redibujó y el contenedor es otro: se mueve el canvas ya creado en vez de recargar todo. */
        rehost(next) {
            if (dead || next === host)
                return;
            io.unobserve(host);
            host = next;
            if (canvas)
                host.appendChild(canvas);
            io.observe(host);
        },
        stop() {
            if (dead)
                return;
            dead = true;
            io.disconnect();
            document.removeEventListener('visibilitychange', sync);
            try {
                rive?.cleanup();
            }
            catch { /* ya liberado */ }
            canvas?.remove();
            rive = canvas = null;
            live.delete(handle);
        },
    };
    document.addEventListener('visibilitychange', sync);
    io.observe(host);
    live.add(handle);
    return handle;
}
/** Compatibilidad con el uso anterior: devuelve la función que detiene la animación. */
export async function mountRive(host, file, o = {}) {
    return attachRive(host, file, o).stop;
}
