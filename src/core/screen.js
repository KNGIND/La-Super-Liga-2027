/* Contrato de una pantalla (ScreenFn) y el contexto que recibe (ScreenCtx).

   Una pantalla es una función así:

     export default function mi(ctx: ScreenCtx) {
       ctx.view(() => `<h1>Hola</h1>`);                 // dibuja (y se redibuja cuando cambian los datos)
       ctx.on('click', '[data-go]', (el) => ctx.navigate('/matches'));   // eventos delegados
     }

   Todo lo que registres con ctx.on / ctx.listen se limpia solo al salir de la pantalla. */
import { bus } from './events.js';
import { delegate } from '../utils/dom.js';
const STRIPS = '.seg, .datestrip, .carousel, .adm-chips';
export function createScreen(el, params, query, nav) {
    const cleanups = [];
    let renderFn = null;
    let opts = {};
    let raf = 0;
    let alive = true;
    let lastHtml = null;
    // onlyIfChanged: los avisos de datos llegan en cada consulta (20–90 s); si la pantalla quedaría igual, no se toca.
    const paint = (onlyIfChanged) => {
        if (!alive || !renderFn)
            return;
        const html = renderFn();
        if (onlyIfChanged === true && html === lastHtml)
            return opts.after?.(el);
        lastHtml = html;
        const active = document.activeElement;
        const keepFocus = active && el.contains(active) && active.id ? active.id : '';
        // Al redibujar se pierde el scroll de las listas horizontales (pestañas, fechas, carruseles):
        // lo guardamos y lo devolvemos. Primero se LEE todo y recién después se ESCRIBE (un solo cálculo de layout).
        const strips = [...el.querySelectorAll(STRIPS)];
        const saved = strips.map((n) => n.scrollLeft);
        el.innerHTML = html;
        const fresh = [...el.querySelectorAll(STRIPS)];
        if (fresh.length) {
            const next = fresh.map((n, i) => {
                let x = saved[i] ?? 0;
                const on = n.querySelector('.is-on');
                if (on && (on.offsetLeft < x || on.offsetLeft + on.offsetWidth > x + n.clientWidth))
                    x = on.offsetLeft - (n.clientWidth - on.offsetWidth) / 2;
                return x;
            });
            fresh.forEach((n, i) => { n.scrollLeft = next[i]; });
        }
        if (keepFocus)
            document.getElementById(keepFocus)?.focus({ preventScroll: true });
        opts.after?.(el);
    };
    const schedule = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => paint(true));
    };
    const ctx = {
        el, params, query,
        view(render, o = {}) {
            renderFn = render;
            opts = o;
            paint();
            for (const ev of o.on ?? ['data'])
                cleanups.push(bus.on(ev, schedule));
        },
        refresh: () => paint(),
        on(type, selector, fn) {
            cleanups.push(delegate(el, type, selector, fn));
        },
        listen(fn) {
            cleanups.push(fn);
        },
        navigate: nav.navigate,
        back: nav.back,
    };
    return {
        ctx,
        destroy() {
            alive = false;
            cancelAnimationFrame(raf);
            cleanups.splice(0).forEach((f) => f());
        },
    };
}
