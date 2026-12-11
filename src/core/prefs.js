/* Preferencias del dispositivo: tema, perfil de rendimiento, notificaciones.
   Se guardan en localStorage (síncrono: el tema tiene que aplicarse antes de pintar). */
import { DEFAULTS, STORAGE_KEYS } from './config.js';
import { bus } from './events.js';
import { ls } from '../services/storage/kv.js';
const storedPrefs = ls.get(STORAGE_KEYS.prefs, {});
const migratePerf = (value) => {
    if (value === 'ultra' || value === 'very-high') return 'very-high';
    if (value === 'eco' || value === 'balanced' || value === 'light') return 'light';
    return value === 'auto' ? 'auto' : DEFAULTS.perf;
};
let prefs = { ...DEFAULTS, lastSeenNotifications: '', ...storedPrefs, perf: migratePerf(storedPrefs.perf) };
export const getPrefs = () => prefs;
export function setPrefs(patch) {
    prefs = { ...prefs, ...patch };
    ls.set(STORAGE_KEYS.prefs, prefs);
    applyPrefs();
    bus.emit('prefs', undefined);
}
/** Detección conservadora: equipos modestos o desconocidos usan el perfil ligero. */
export function detectPerf() {
    const nav = navigator;
    const mem = nav.deviceMemory ?? 4;
    const cores = nav.hardwareConcurrency ?? 4;
    const saveData = nav.connection?.saveData;
    if (saveData || mem <= 4 || cores <= 4) return 'light';
    if (mem >= 6 && cores >= 8) return 'very-high';
    return 'light';
}
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function effectivePerf() {
    const p = prefs.perf === 'auto' ? detectPerf() : prefs.perf;
    return p;
}
export function effectiveTheme() {
    if (prefs.theme === 'system')
        return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    return prefs.theme;
}
/** Pone data-theme y data-perf en <html>. Los estilos hacen el resto. */
export function applyPrefs() {
    const root = document.documentElement;
    const theme = effectiveTheme();
    root.dataset.theme = theme;
    root.dataset.perf = effectivePerf();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
        meta.setAttribute('content', theme === 'dark' ? '#0D0E12' : '#EEF0F4');
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => prefs.theme === 'system' && applyPrefs());
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applyPrefs);
