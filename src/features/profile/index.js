/* PERFIL: cuenta (si hay nube), nombre, favoritos, preferencias y actividad. */
import { crest } from '../../components/cards/crest.js';
import { icon } from '../../components/icons.js';
import { textField, toggle } from '../../components/inputs/index.js';
import { notice } from '../../components/loaders/index.js';
import { toast } from '../../components/modals/index.js';
import { BACKEND } from '../../core/config.js';
import { getPrefs, setPrefs } from '../../core/prefs.js';
import { getData, getStatus, resetLocal } from '../../services/data/index.js';
import { team } from '../../services/data/selectors.js';
import { getPredictions, totalPoints } from '../../services/data/predictions.js';
import { requestSystemPermission, systemPermission } from '../../services/notifications/index.js';
import { currentProfile, signIn, signOut, signUp } from '../../services/supabase/auth.js';
import { SbError, getSession } from '../../services/supabase/client.js';
import { avatarUrl, favoritePlayers, favoriteTeams, getActivity, getAvatarSource, setAvatarSource, getBanner, setBanner, initialOf, logActivity, setAvatar, setName, userName } from '../../services/user.js';
import { pickImageFile, resizeImage } from '../../utils/image.js';
import { confirmDialog } from '../../components/modals/index.js';
import { esc } from '../../utils/dom.js';
import { timeAgo } from '../../utils/format.js';
const profile = (ctx) => {
    let mode = 'in';
    let err = '';
    let tab = 'fav', editing = false;
    let draft = null, adjusting = false; // borrador de la portada mientras se mueven los controles
    const imgStyle = (b) => `object-position:${b.x}% ${b.y}%;transform:scale(${b.zoom / 100});transform-origin:${b.x}% ${b.y}%`;
    const SLIDERS = [['zoom', 'Tamaño de la foto', 100, 300], ['x', 'Mover a los lados', 0, 100], ['y', 'Mover arriba o abajo', 0, 100], ['h', 'Alto de la portada', 110, 260]];
    function bannerHtml() {
        const b = draft ?? getBanner();
        return `<div class="pf-banner" style="height:${b?.h ?? 140}px">${b ? `<img src="${esc(b.src)}" alt="" style="${imgStyle(b)}">` : ''}
          <div class="pf-banner__tools">${b ? `<button class="btn btn--sm" data-banner-adjust>${adjusting ? 'Listo' : 'Ajustar'}</button>` : ''}<button class="btn btn--sm" data-banner-pick>${icon('image', 16)} ${b ? 'Cambiar' : 'Agregar portada'}</button></div></div>
        ${b && adjusting ? `<div class="card card--pad pf-adjust">${SLIDERS.map(([k, label, min, max]) => `<label>${label}<input type="range" data-banner="${k}" min="${min}" max="${max}" value="${b[k]}"></label>`).join('')}<button class="btn btn--sm btn--ghost" data-banner-del>Quitar portada</button></div>` : ''}`;
    }
    let crop = null; // foto de perfil que se está encuadrando
    // El recorte cuadrado es exactamente lo que se ve en el círculo.
    function drawCrop() {
        const canvas = ctx.el.querySelector('[data-crop-canvas]');
        if (!canvas || !crop)
            return;
        const { img, zoom, x, y } = crop;
        const side = Math.min(img.width, img.height) / (zoom / 100);
        const g = canvas.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, 256, 256);
        g.drawImage(img, (img.width - side) * x / 100, (img.height - side) * y / 100, side, side, 0, 0, 256, 256);
    }
    const cropHtml = () => (crop ? `<div class="card card--pad pf-adjust pf-crop"><b>Ajustar foto de perfil</b><canvas data-crop-canvas width="256" height="256" aria-label="Vista previa"></canvas>
        ${[['zoom', 'Tamaño', 100, 300], ['x', 'Mover a los lados', 0, 100], ['y', 'Mover arriba o abajo', 0, 100]].map(([k, label, min, max]) => `<label>${label}<input type="range" data-crop="${k}" min="${min}" max="${max}" value="${crop[k]}"></label>`).join('')}
        <div class="row" style="gap:8px"><button class="btn btn--primary grow" data-crop-save>Guardar</button><button class="btn" data-crop-cancel>Cancelar</button></div></div>` : '');
    const saveBanner = (value) => setBanner(value).catch(() => toast('No se pudo guardar la portada', 'error'));
    ctx.view(() => {
        const d = getData(), p = getPrefs(), st = getStatus();
        const cloud = BACKEND.enabled && st.mode !== 'local';
        const logged = !!getSession();
        const prof = currentProfile();
        const perm = systemPermission();
        const favT = favoriteTeams().map((id) => team(d, id)).filter(Boolean);
        const account = cloud && !logged ? `
      <section class="section"><div class="card card--pad">
        <h3>${mode === 'in' ? 'Iniciar sesión' : 'Crear cuenta'}</h3>
        <p class="muted mb-3">Con tu cuenta tus pronósticos y favoritos se guardan en la nube y entrás al ranking.</p>
        <form data-auth novalidate>
          ${mode === 'up' ? textField({ name: 'name', label: 'Nombre visible', required: true, autocomplete: 'nickname' }) : ''}
          ${textField({ name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' })}
          ${textField({ name: 'password', label: 'Contraseña', type: 'password', required: true, autocomplete: mode === 'in' ? 'current-password' : 'new-password', hint: mode === 'up' ? 'Mínimo 6 caracteres.' : '' })}
          ${err ? `<p class="form-error" role="alert">${esc(err)}</p>` : ''}
          <button class="btn btn--primary btn--block" type="submit">${mode === 'in' ? 'Entrar' : 'Registrarme'}</button>
        </form>
        <button class="btn btn--ghost btn--block mt-2" data-switch>${mode === 'in' ? '¿No tenés cuenta? Registrate' : 'Ya tengo cuenta'}</button>
      </div></section>`
            : logged ? `<section class="section"><div class="card card--pad row row--between"><div><b>${esc(prof?.email ?? getSession().email)}</b><br><small>Rol: ${esc(prof?.role ?? 'sin perfil cargado')}</small></div><button class="btn btn--sm" data-logout>${icon('log-out', 16)} Salir</button></div>
        ${!prof ? notice('Sesión iniciada, pero no se pudo leer tu perfil (¿falta correr la migración?).', 'warn') : ''}</section>`
                : `<section class="section">${notice('Estás en modo local: tu perfil y pronósticos se guardan solo en este dispositivo. Para cuentas y ranking, configurá Supabase (docs/supabase.md).', 'info')}</section>`;
        const preds = Object.keys(getPredictions()).length;
        const panels = {
            fav: () => `<div class="card card--pad">
        ${favT.length ? `<div class="row row--wrap">${favT.map((t) => `<a class="chip chip--accent" href="#/team/${esc(t.id)}">${crest(t, 18)} ${esc(t.name)}</a>`).join('')}</div>` : '<p class="muted">Tocá la ★ en un equipo o jugador para marcarlo como favorito.</p>'}
        <p class="muted mt-3"><small>${favoritePlayers().length} jugador(es) favorito(s)</small></p></div>`,
            activity: () => `<div class="card card--pad list">${getActivity().slice(0, 8).map((a) => `<div class="list__row"><span class="grow">${esc(a.text)}</span><small>${esc(timeAgo(a.at))}</small></div>`).join('') || '<p class="muted">Todavía no hay actividad.</p>'}</div>`,
            settings: () => `<div class="card card--pad" data-prefs>
        <div class="field"><span class="field__label">Tema</span><div class="seg seg--full">${[['light', 'Claro'], ['dark', 'Oscuro'], ['system', 'Sistema']].map(([v, l]) => `<button class="seg__btn ${p.theme === v ? 'is-on' : ''}" data-theme="${v}">${l}</button>`).join('')}</div></div>
        <div class="field">
          <span class="field__label">Rendimiento</span>
          <div class="seg seg--full">${[['auto', 'Automático'], ['light', 'Ligero'], ['very-high', 'Muy alto']].map(([v, l]) => `<button class="seg__btn ${p.perf === v ? 'is-on' : ''}" data-perf="${v}">${l}</button>`).join('')}</div>
          <p class="muted mt-2"><small>${p.perf === 'auto' ? 'El dispositivo elige el perfil más adecuado. Podés cambiarlo manualmente cuando quieras.' : p.perf === 'light' ? 'Fondos sólidos, sin desenfoque y efectos reducidos para priorizar fluidez.' : 'Liquid Glass sutil, transparencias y transiciones completas.'}</small></p>
        </div>
        ${toggle('notifyMatches', 'Avisos de partidos', p.notifyMatches, 'Cuando empieza un partido')}
        ${toggle('notifyResults', 'Avisos de resultados y goles', p.notifyResults)}
        ${toggle('notifyNews', 'Avisos de noticias y comunicados', p.notifyNews)}
        ${perm === 'default' ? `<button class="btn btn--block mt-3" data-perm>${icon('bell', 18)} Permitir avisos del sistema</button>` : `<p class="muted mt-3"><small>Avisos del sistema: ${perm === 'granted' ? 'permitidos' : perm === 'denied' ? 'bloqueados en el navegador' : 'no disponibles en este navegador'}. Los avisos con la app cerrada requieren push (pendiente de integración).</small></p>`}
      </div>`,
        };
        return `
      ${bannerHtml()}
      <section class="pf-hero">
        <button class="avatar avatar--lg" data-photo aria-label="Cambiar foto de perfil">
          ${avatarUrl() ? `<img class="avatar__img" src="${esc(avatarUrl())}" alt="">` : initialOf() === '·' ? icon('user', 48) : esc(initialOf())}
        </button>
        <h2>${esc(userName() || 'Invitado')}</h2>
        <small>${logged ? esc(prof?.email ?? 'Cuenta conectada') : 'Perfil de este dispositivo'}</small>
        ${avatarUrl() ? '<div class="row" style="gap:6px;justify-content:center"><button class="btn btn--sm" data-photo-adjust>Ajustar foto</button><button class="btn btn--sm btn--ghost" data-photo-del>Quitar foto</button></div>' : ''}
      </section>
      ${cropHtml()}
      <div class="pf-tiles">
        <button data-photo>${icon('image', 22)}<span>${avatarUrl() ? 'Cambiar foto' : 'Agregar foto'}</span></button>
        <button data-edit-name>${icon('pencil', 22)}<span>Editar nombre</span></button>
        <button data-tab="settings">${icon('sliders', 22)}<span>Ajustes</span></button>
      </div>
      ${editing ? `<div class="card card--pad mt-3"><form data-name class="row" style="align-items:flex-end"><div class="grow">${textField({ name: 'name', label: 'Nombre visible', value: userName() })}</div><button class="btn btn--primary" type="submit" style="margin-bottom:12px">Guardar</button></form></div>` : ''}
      <div class="pf-stats">
        <div><b>${totalPoints()}</b><small>Puntos</small></div>
        <div><b>${preds}</b><small>Pronósticos</small></div>
        <div><b>${favT.length + favoritePlayers().length}</b><small>Favoritos</small></div>
      </div>
      ${account}
      <div class="seg seg--full pf-tabs">${[['fav', 'Favoritos'], ['activity', 'Actividad'], ['settings', 'Ajustes']].map(([v, l]) => `<button class="seg__btn ${tab === v ? 'is-on' : ''}" data-tab="${v}">${l}</button>`).join('')}</div>
      ${panels[tab]()}
      <section class="section"><a class="btn btn--block" href="#/admin">${icon('database', 18)} Panel de administración</a>${st.mode === 'local' ? '<button class="btn btn--ghost btn--block mt-2" data-reset>Volver a los datos de ejemplo</button>' : ''}</section>`;
    }, { on: ['data', 'session', 'prefs', 'predictions'], after: drawCrop });
    ctx.on('submit', '[data-auth]', async (form, ev) => {
        ev.preventDefault();
        const f = new FormData(form);
        const email = String(f.get('email') ?? '').trim(), pass = String(f.get('password') ?? ''), name = String(f.get('name') ?? '').trim();
        err = '';
        if (!/^\S+@\S+\.\S+$/.test(email))
            err = 'Escribí un email válido.';
        else if (pass.length < 6)
            err = 'La contraseña necesita al menos 6 caracteres.';
        else if (mode === 'up' && name.length < 2)
            err = 'Escribí tu nombre (mínimo 2 letras).';
        if (err)
            return ctx.refresh();
        try {
            if (mode === 'in') {
                await signIn(email, pass);
                logActivity('Iniciaste sesión');
                toast('Sesión iniciada', 'success');
            }
            else if (await signUp(email, pass, name)) {
                logActivity('Creaste tu cuenta');
                toast('¡Cuenta creada!', 'success');
            }
            else {
                toast('Revisá tu email para confirmar la cuenta', 'info', 6000);
                mode = 'in';
            }
        }
        catch (e) {
            err = e instanceof SbError ? e.friendly : 'No se pudo completar la operación.';
        }
        ctx.refresh();
    });
    ctx.on('submit', '[data-name]', async (form, ev) => {
        ev.preventDefault();
        const v = String(new FormData(form).get('name') ?? '');
        try {
            await setName(v);
            editing = false;
            toast('Nombre guardado', 'success');
            ctx.refresh();
        }
        catch {
            toast('No se pudo guardar', 'error');
        }
    });
    ctx.on('click', '[data-banner-pick]', async () => {
        const file = await pickImageFile();
        if (!file)
            return;
        try {
            draft = null;
            await setBanner({ src: await resizeImage(file, 1280), zoom: 100, x: 50, y: 50, h: getBanner()?.h ?? 160 });
            adjusting = true;
            ctx.refresh();
        }
        catch (e) {
            toast(e.message || 'No se pudo guardar la portada', 'error');
        }
    });
    ctx.on('click', '[data-banner-adjust]', () => { adjusting = !adjusting; ctx.refresh(); });
    ctx.on('click', '[data-banner-del]', async () => { draft = null; adjusting = false; await saveBanner(null); ctx.refresh(); });
    // Mientras se arrastra solo se mueve la imagen (redibujar cortaría el gesto); al soltar se guarda.
    ctx.on('input', '[data-banner]', (input) => {
        draft = { ...(draft ?? getBanner()), [input.dataset.banner]: Number(input.value) };
        const box = ctx.el.querySelector('.pf-banner');
        box.style.height = `${draft.h}px`;
        box.querySelector('img').style.cssText = imgStyle(draft);
    });
    ctx.on('change', '[data-banner]', async () => {
        if (draft)
            await saveBanner(draft);
        draft = null;
    });
    ctx.on('click', '[data-tab]', (el) => { tab = el.dataset.tab; ctx.refresh(); });
    ctx.on('click', '[data-edit-name]', () => { editing = !editing; ctx.refresh(); });
    ctx.on('click', '[data-switch]', () => { mode = mode === 'in' ? 'up' : 'in'; err = ''; ctx.refresh(); });
    ctx.on('click', '[data-logout]', async () => { await signOut(); toast('Sesión cerrada'); ctx.refresh(); });
    ctx.on('click', '[data-theme]', (el) => setPrefs({ theme: el.dataset.theme }));
    ctx.on('click', '[data-perf]', (el) => setPrefs({ perf: el.dataset.perf }));
    ctx.on('change', '[data-pref]', (el) => setPrefs({ [el.name]: el.checked }));
    ctx.on('click', '[data-perm]', async () => { await requestSystemPermission(); ctx.refresh(); });
    ctx.on('click', '[data-reset]', async () => { if (await confirmDialog('Se borran tus cambios locales y vuelven los datos de ejemplo.', { danger: true, confirm: 'Borrar cambios' })) {
        await resetLocal();
        toast('Datos restaurados', 'success');
    } });
    async function openCrop(src, frame) {
        const img = new Image();
        img.src = src;
        await img.decode();
        crop = { src, img, zoom: 100, x: 50, y: 50, ...frame };
        ctx.refresh();
        ctx.el.querySelector('.pf-crop')?.scrollIntoView({ block: 'nearest' });
    }
    const attempt = (job) => job().catch((e) => toast(e?.message || 'No se pudo usar esa imagen', 'error'));
    ctx.on('click', '[data-photo]', () => attempt(async () => {
        const file = await pickImageFile();
        if (file)
            await openCrop(await resizeImage(file, 800));
    }));
    ctx.on('click', '[data-photo-adjust]', () => attempt(async () => {
        const saved = await getAvatarSource();
        // Si la foto actual no salió de ese original (p. ej. se eligió en la bienvenida), se ajusta la actual.
        if (saved && saved.out === avatarUrl())
            await openCrop(saved.src, { zoom: saved.zoom, x: saved.x, y: saved.y });
        else
            await openCrop(avatarUrl());
    }));
    ctx.on('input', '[data-crop]', (input) => {
        crop[input.dataset.crop] = Number(input.value);
        drawCrop();
    });
    ctx.on('click', '[data-crop-cancel]', () => { crop = null; ctx.refresh(); });
    ctx.on('click', '[data-crop-save]', () => attempt(async () => {
        const { src, zoom, x, y } = crop;
        const out = ctx.el.querySelector('[data-crop-canvas]').toDataURL('image/jpeg', 0.85);
        await setAvatarSource({ src, zoom, x, y, out });
        crop = null;
        await setAvatar(out);
        ctx.refresh();
        toast('Foto actualizada', 'success');
    }));
    ctx.on('click', '[data-photo-del]', async () => { await setAvatar(''); await setAvatarSource(null); crop = null; ctx.refresh(); toast('Foto quitada', 'info'); });
};
export default profile;
