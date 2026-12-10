/* Ajustes del header que elige el admin. Todo lo que llega (nube o dispositivo) se valida acá. */
import { getMods } from '../../services/mods/store.js';
import { safeMode } from '../../services/mods/safe.js';

export const BUTTONS = ['menu', 'notifications', 'search', 'profile'];
const button = () => ({ show: true, size: 44, shape: 'circle', bg: '', fg: '', shadow: true });
export const defaultHeader = () => ({
    brand: { mode: 'text', text: '', color: '', color2: '', size: 18, weight: 800, spacing: 0, upper: false, align: 'center', image: '', imageSize: 32, imageShape: 'rounded' },
    menu: button(), notifications: { ...button(), size: 40 }, search: { ...button(), size: 40 }, profile: button(),
    bar: { height: 64, bg: '', line: false, fade: true, joined: true },
});
const num = (v, min, max, d) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : d);
const color = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : '');
const pick = (v, list) => (list.includes(v) ? v : list[0]);

export function normalizeHeader(raw) {
    const out = defaultHeader();
    const r = raw && typeof raw === 'object' ? raw : {};
    const b = { ...out.brand, ...r.brand };
    out.brand = {
        mode: pick(b.mode, ['text', 'image', 'both']), text: String(b.text ?? '').slice(0, 24), color: color(b.color), color2: color(b.color2),
        size: num(b.size, 12, 30, 18), weight: num(b.weight, 400, 800, 800), spacing: num(b.spacing, 0, 6, 0), upper: !!b.upper,
        align: pick(b.align, ['center', 'left']),
        image: /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(b.image) ? b.image : '',
        imageSize: num(b.imageSize, 20, 52, 32), imageShape: pick(b.imageShape, ['rounded', 'circle', 'square']),
    };
    for (const k of BUTTONS) {
        const v = { ...out[k], ...r[k] };
        out[k] = { show: k === 'menu' || v.show !== false, size: num(v.size, 34, 56, 44), shape: pick(v.shape, ['circle', 'rounded', 'square']), bg: color(v.bg), fg: color(v.fg), shadow: v.shadow !== false };
    }
    const bar = { ...out.bar, ...r.bar };
    out.bar = { height: num(bar.height, 56, 80, 64), bg: color(bar.bg), line: !!bar.line, fade: bar.fade !== false, joined: bar.joined !== false };
    return out;
}
export const getHeaderConfig = () => normalizeHeader(safeMode() ? null : getMods().overrides.header);
