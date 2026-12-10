/* EDITOR DEL HEADER (panel admin): vista previa, un elemento por vez y "Guardar para todos". */
import { defaultHeader, getHeaderConfig, normalizeHeader } from '../../components/header/config.js';
import { renderHeader, styleBar } from '../../components/header/index.js';
import { icon } from '../../components/icons.js';
import { confirmDialog, toast } from '../../components/modals/index.js';
import { getData } from '../../services/data/index.js';
import { saveHeader, storageLabel } from '../../services/mods/store.js';
import { avatarUrl, initialOf } from '../../services/user.js';
import { esc } from '../../utils/dom.js';
import { pickImageFile, resizeImage } from '../../utils/image.js';

const PARTS = [
    ['brand', 'Nombre y logo', 'El texto o la imagen del centro.'],
    ['menu', 'Menú', 'El botón de las tres líneas. No se puede ocultar.'],
    ['notifications', 'Notificaciones', 'La campana.'],
    ['search', 'Buscar', 'La lupa.'],
    ['profile', 'Perfil', 'Tu foto, a la derecha.'],
    ['bar', 'Barra', 'El fondo y el alto de todo el encabezado.'],
];

export function createHeaderEditor() {
    const el = document.createElement('div');
    el.className = 'hed';
    let draft = getHeaderConfig();
    let saved = JSON.stringify(draft);
    let part = 'brand', preview = true;

    const opts = (path, label, list, cur) => `<div class="hed__f"><span>${label}</span><div class="hed__opts">${list.map(([v, t]) => `<button type="button" data-set="${path}" data-val="${v}" class="${String(cur) === String(v) ? 'is-on' : ''}">${t}</button>`).join('')}</div></div>`;
    const range = (path, label, cur, min, max) => `<label class="hed__f"><span>${label}: <b data-out="${path}">${cur}</b></span><input type="range" data-path="${path}" min="${min}" max="${max}" value="${cur}"></label>`;
    const color = (path, label, cur) => `<div class="hed__f"><span>${label}</span><div class="hed__opts"><input type="color" data-path="${path}" value="${cur || '#4f7cff'}" aria-label="${label}"><button type="button" data-set="${path}" data-val="" class="${cur ? '' : 'is-on'}">Automático</button></div></div>`;
    const check = (path, label, cur) => `<label class="hed__check"><span>${label}</span><input type="checkbox" data-path="${path}" ${cur ? 'checked' : ''}></label>`;

    function controls() {
        const c = draft[part];
        if (part === 'brand')
            return opts('brand.mode', 'Qué mostrar', [['text', 'Solo texto'], ['image', 'Solo imagen'], ['both', 'Imagen y texto']], c.mode)
                + (c.mode !== 'image' ? `<label class="hed__f"><span>Texto</span><input class="input" data-path="brand.text" maxlength="24" value="${esc(c.text)}" placeholder="${esc(getData().league.name)}"></label>`
                    + range('brand.size', 'Tamaño del texto', c.size, 12, 30)
                    + opts('brand.weight', 'Grosor', [[400, 'Fino'], [600, 'Medio'], [800, 'Grueso']], c.weight)
                    + range('brand.spacing', 'Separación entre letras', c.spacing, 0, 6)
                    + check('brand.upper', 'En MAYÚSCULAS', c.upper)
                    + color('brand.color', 'Color del texto', c.color)
                    + (c.color ? color('brand.color2', 'Segundo color (degradado)', c.color2) : '') : '')
                + (c.mode !== 'text' ? `<div class="hed__f"><span>Imagen</span><div class="hed__opts"><button type="button" data-act="photo">${c.image ? 'Cambiar foto' : 'Agregar foto'}</button>${c.image ? '<button type="button" data-set="brand.image" data-val="">Quitar</button>' : ''}</div></div>`
                    + range('brand.imageSize', 'Tamaño de la imagen', c.imageSize, 20, 52)
                    + opts('brand.imageShape', 'Forma de la imagen', [['rounded', 'Redondeada'], ['circle', 'Círculo'], ['square', 'Cuadrada']], c.imageShape) : '')
                + opts('brand.align', 'Posición', [['center', 'Centro'], ['left', 'Junto al menú']], c.align);
        if (part === 'bar')
            return range('bar.height', 'Alto', c.height, 56, 80) + color('bar.bg', 'Color de fondo', c.bg)
                + check('bar.fade', 'Fondo al desplazarse', c.fade) + check('bar.line', 'Línea inferior', c.line)
                + check('bar.joined', 'Juntar campana y lupa', c.joined);
        return (part === 'menu' ? '' : check(`${part}.show`, 'Mostrar este botón', c.show))
            + range(`${part}.size`, 'Tamaño', c.size, 34, 56)
            + opts(`${part}.shape`, 'Forma', [['circle', 'Círculo'], ['rounded', 'Redondeado'], ['square', 'Cuadrado']], c.shape)
            + color(`${part}.bg`, 'Color del botón', c.bg) + color(`${part}.fg`, 'Color del ícono', c.fg)
            + check(`${part}.shadow`, 'Sombra', c.shadow)
            + '<button type="button" class="btn btn--sm" data-act="copy">Usar este estilo en los 4 botones</button>';
    }

    function paintPreview() {
        const bar = el.querySelector('.appbar');
        if (!bar) return;
        const d = getData();
        bar.innerHTML = renderHeader({ unread: 2, initial: initialOf(), avatar: avatarUrl(), logo: d.league.logo, name: d.league.name }, false, '', draft);
        styleBar(bar, draft, false);
        el.querySelector('[data-state]').textContent = JSON.stringify(draft) === saved ? 'Sin cambios' : 'Tenés cambios sin guardar';
    }

    function paint() {
        el.innerHTML = `
        <button type="button" class="btn btn--sm" data-act="preview">${icon('eye', 16)} ${preview ? 'Ocultar vista previa' : 'Mostrar vista previa'}</button>
        <div class="hed__stage" ${preview ? '' : 'hidden'}><div class="appbar"></div></div>
        <div class="hed__tabs" role="group" aria-label="Qué querés cambiar">${PARTS.map(([id, t]) => `<button type="button" data-part="${id}" class="${part === id ? 'is-on' : ''}">${t}</button>`).join('')}</div>
        <div class="card card--pad stack"><p class="muted">${PARTS.find(([id]) => id === part)[2]}</p>${controls()}</div>
        <p class="muted"><small><span data-state></span> · Se guarda en: ${esc(storageLabel())}</small></p>
        <div class="row row--wrap"><button type="button" class="btn btn--primary" data-act="save">Guardar para todos</button><button type="button" class="btn" data-act="discard">Descartar</button><button type="button" class="btn btn--ghost" data-act="reset">Volver al original</button></div>`;
        paintPreview();
    }

    function set(path, value) {
        const [a, b] = path.split('.');
        draft = normalizeHeader({ ...draft, [a]: { ...draft[a], [b]: value } });
    }

    el.addEventListener('input', (e) => {
        const t = e.target, path = t.dataset.path;
        if (!path || t.type === 'checkbox') return;
        set(path, t.type === 'range' ? Number(t.value) : t.value);
        const out = el.querySelector(`[data-out="${path}"]`);
        if (out) out.textContent = t.value;
        paintPreview();
    });
    el.addEventListener('change', (e) => {
        const t = e.target, path = t.dataset.path;
        if (!path) return;
        if (t.type === 'checkbox') { set(path, t.checked); paint(); }
        else if (t.type === 'color') paint();
    });
    el.addEventListener('click', async (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.dataset.part) { part = t.dataset.part; return paint(); }
        if (t.dataset.set) {
            set(t.dataset.set, t.dataset.set === 'brand.weight' ? Number(t.dataset.val) : t.dataset.val);
            return paint();
        }
        const act = t.dataset.act;
        if (act === 'preview') { preview = !preview; return paint(); }
        if (act === 'copy') {
            const { shape, size, bg, fg, shadow } = draft[part];
            for (const k of ['menu', 'notifications', 'search', 'profile']) draft[k] = { ...draft[k], shape, size, bg, fg, shadow };
            toast('Estilo copiado a los 4 botones', 'success');
            return paint();
        }
        if (act === 'photo') {
            const f = await pickImageFile();
            if (!f) return;
            try { set('brand.image', await resizeImage(f, 160)); paint(); }
            catch (x) { toast(x.message, 'error'); }
            return;
        }
        if (act === 'discard') { draft = JSON.parse(saved); return paint(); }
        if (act === 'reset') { draft = defaultHeader(); return paint(); }
        if (act === 'save') {
            if (!await confirmDialog('El header va a cambiar para todos los usuarios.', { confirm: 'Guardar para todos' })) return;
            try { await saveHeader(draft); saved = JSON.stringify(draft); toast('Header guardado', 'success'); paintPreview(); }
            catch (x) { toast(x.message || 'No se pudo guardar', 'error', 5000); }
        }
    });
    paint();
    return el;
}
