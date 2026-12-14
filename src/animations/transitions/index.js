/* TRANSICIONES. Todo lo que se anima acá usa SOLO transform y opacity (se resuelve en la GPU, sin recalcular layout).
   - enterView(): entrada de cada pantalla. La usa el router. Se omite en Rendimiento ligero y con "reducir movimiento".
   - withTransition(): View Transitions API (captura la pantalla entera: costosa en Android). Hoy no la usa nadie. */
import { effectivePerf, reducedMotion } from '../../core/prefs.js';
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
/** Entrada de pantalla: sube 6 px y aparece. Con la Web Animations API no hace falta forzar un reflow para reiniciarla. */
export function enterView(el) {
    el.getAnimations?.().forEach((a) => a.cancel()); // si el usuario navega rápido, no se acumulan
    if (!el.animate || reducedMotion() || effectivePerf() !== 'very-high')
        return;
    el.animate([{ opacity: 0, transform: 'translate3d(0, 6px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
}
export function withTransition(update) {
    const d = document;
    if (d.startViewTransition && effectivePerf() === 'very-high' && !reducedMotion())
        d.startViewTransition(update);
    else
        update();
}
