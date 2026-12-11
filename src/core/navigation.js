/* Navegación principal: pestañas, menú y resolución de la sección activa.
   El cambio entre secciones se realiza desde la navegación visible; los carruseles internos conservan sus gestos. */
import { NAV } from './config.js';
import { pathOf, setTabResolver } from './router.js';
import { featureById } from '../features/registry.js';

const visible = (id) => {
    const f = featureById(id);
    return f && !NAV.disabled.includes(id) ? f : undefined;
};
export const tabFeatures = () => NAV.tabs.map(visible).filter(Boolean);
export const drawerFeatures = () => NAV.drawer.map(visible).filter(Boolean);

/** ¿La ruta actual pertenece a esta pestaña? (el detalle de un partido cuenta como "Partidos"). */
export function isActive(f, path = pathOf()) {
    const base = f.path === '/' ? '/' : f.path;
    if (base === '/') return path === '/';
    if (path === base || path.startsWith(base + '/')) return true;
    const alias = { matches: ['/match/'], news: ['/news/'], teams: ['/team/'] };
    return (alias[f.id] ?? []).some((p) => path.startsWith(p));
}

/* El router conserva animaciones direccionales al tocar una pestaña, sin habilitar swipe global. */
setTabResolver((path) => tabFeatures().findIndex((f) => isActive(f, path)));
