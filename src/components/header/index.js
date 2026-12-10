/* Header: menú · nombre o logo · notificaciones, buscar y perfil. */
import { APP } from '../../core/config.js';
import { icon } from '../icons.js';
import { esc } from '../../utils/dom.js';

const RADIUS = { circle: '50%', rounded: '16px', square: '8px' };
const vars = (c) => [
    `--h-size:${c.size}px`, `--h-radius:${RADIUS[c.shape]}`,
    c.bg && `--h-bg:${c.bg}`, c.fg && `--h-fg:${c.fg}`, !c.shadow && '--h-shadow:none',
].filter(Boolean).join(';');
const back = `<button class="back-btn" data-act="back" aria-label="Volver">${icon('arrow-left', 24)}</button>`;

function brandHtml(b, name, logo) {
    const text = b.text || name || APP.name;
    const img = b.image || logo;
    const showImg = b.mode !== 'text' && img;
    const showText = b.mode !== 'image' || !img;
    const paint = b.color && b.color2
        ? `background:linear-gradient(90deg,${b.color},${b.color2});-webkit-background-clip:text;background-clip:text;color:transparent;`
        : b.color ? `color:${b.color};` : '';
    const style = `font-size:${b.size}px;font-weight:${b.weight};letter-spacing:${b.spacing}px;${b.upper ? 'text-transform:uppercase;' : ''}${paint}`;
    const radius = { rounded: '10px', circle: '50%', square: '0' }[b.imageShape];
    return `<a class="brand" href="#/" data-act="brand" aria-label="${esc(text)}, ir al inicio">${showImg ? `<img class="brand__logo" src="${esc(img)}" alt="" style="--h-img:${b.imageSize}px;border-radius:${radius}">` : ''}${showText ? `<span class="brand__name" style="${style}">${esc(text)}</span>` : ''}</a>`;
}

export function renderHeader(s, immersive, title, c) {
    if (immersive)
        return `<div class="appbar__side">${back}</div><div class="brand brand--title"><span class="brand__name">${esc(title)}</span></div><div class="appbar__side appbar__side--end"><button class="hbtn" data-act="share" aria-label="Compartir">${icon('share', 22)}</button></div>`;
    const link = (key, href, label, inner) => (c[key].show ? `<a class="hbtn" href="${href}" aria-label="${label}" style="${vars(c[key])}">${inner}</a>` : '');
    const tools = link('notifications', '#/notifications', 'Notificaciones', `${icon('bell', 21)}${s.unread ? `<span class="dot-badge">${s.unread > 9 ? '9+' : s.unread}</span>` : ''}`)
        + link('search', '#/search', 'Buscar', icon('search', 21));
    const profile = c.profile.show
        ? `<a class="hbtn avatar" href="#/profile" aria-label="Perfil" style="${vars(c.profile)}">${s.avatar ? `<img class="avatar__img" src="${esc(s.avatar)}" alt="">` : s.initial === '·' ? icon('user', 20) : esc(s.initial)}</a>` : '';
    return `<div class="appbar__side"><button class="hbtn" data-act="menu" aria-label="Abrir menú" style="${vars(c.menu)}">${icon('menu', 22)}</button></div>${brandHtml(c.brand, s.name, s.logo)}<div class="appbar__side appbar__side--end">${c.bar.joined && tools ? `<div class="hgroup">${tools}</div>` : tools}${profile}</div>`;
}

/** Ajustes de la barra completa (alto, color, línea), aplicados al elemento .appbar. */
export function styleBar(el, c, immersive) {
    el.classList.toggle('brand-left', !immersive && c.brand.align === 'left');
    el.classList.toggle('has-line', c.bar.line);
    el.classList.toggle('no-fade', !c.bar.fade && !c.bar.bg);
    el.classList.toggle('has-barbg', !!c.bar.bg);
    el.style.setProperty('--h-bar', `${c.bar.height}px`);
    if (c.bar.bg) el.style.setProperty('--h-barbg', c.bar.bg);
    else el.style.removeProperty('--h-barbg');
}
