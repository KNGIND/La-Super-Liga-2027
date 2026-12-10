/* ESTUDIO DE NAVEGACIÓN · proyecto del Creador  (se monta como «global»: corre para TODOS los usuarios)
   ----------------------------------------------------------------------------------------------------
   Qué hace
     · Reemplaza la barra inferior de la app por una de 19 estilos (los de tus dos imágenes) y la deja
       personalizable: tamaño, forma, colores (claro y oscuro), vidrio/blur, sombras, animaciones, botón especial.
     · Agrega la sección «Navegación» al menú del panel de admin (solo la ven los admin): ahí se elige y se ajusta.
     · «Guardar para todos» guarda los ajustes con el proyecto (api.saveSettings): en la nube los ven todos los usuarios.
     · Respeta el perfil de rendimiento de cada dispositivo (ECO sin blur ni animaciones) y «reducir movimiento».

   Cómo está ordenado este archivo (buscá los carteles ═══)
     1 · ESTILOS        → los 19 estilos como datos. Para cambiar la forma de uno o crear otro: editá acá.
     2 · RESOLVER       → junta estilo + ajustes y los convierte en variables CSS (los números se validan acá).
     3 · BARRA          → arma el HTML de la barra y posiciona el indicador deslizante.
     4 · APLICAR        → pone la barra viva en la app y la mantiene sincronizada (rutas, pestañas, ajustes).
     5 · ESTUDIO        → la pantalla de ajustes del panel (galería, controles, vista previa, guardar).
   Los estilos visuales (CSS) están en style.css de este mismo proyecto. */

/* ═══════════════════════════ 1 · ESTILOS ═══════════════════════════ */

/* Valores por defecto de TODO lo ajustable. Cada estilo cambia solo lo que necesita. */
const BASE = {
  layout: 'float',      // bar = pegada al borde · float = isla flotante · tiles = fichas separadas
  fit: 'stretch',       // stretch = ocupa el ancho · hug = se ajusta a su contenido
  width: 440, height: 64, radius: 32, itemRadius: 24, pad: 6, gap: 2, itemW: 54, bottom: 12, side: 12,
  icon: 22, font: 11, stroke: 1.9,
  labels: 'always',     // always = siempre · active = solo la activa · never = nunca
  upper: false, hideActiveIcon: false,
  ind: 'pill',          // indicador del ítem activo: none | pill | underline | dot | topbar
  fill: 'none',         // relleno del ícono activo: none | tint | solid
  fab: 'none',          // botón especial: none | inside | raised | attached | detached
  fabId: 'predictions', fabSize: 52, fabRound: 50, fabRaise: 22, fabGap: -6, fabLabel: false, notch: false,
  blur: 0, glass: 100, shine: false, shadow: 'soft', border: 1, borderAlpha: 100, actAlpha: 100, angle: 135,
  anim: 'slide', speed: 280, iconAnim: 'pop', press: true, fabAnim: 'none', enter: 'rise', autoHide: false,
};

/* Colores por defecto (hex). Un estilo puede cambiar los que quiera, por tema. */
const PAL = {
  dark:  { bg: '#17171a', bg2: '', fg: '#9a9aa3', on: '#ffffff', act: '#34343a', acc: '#4f7cff', fab: '#ffbf69', fabfg: '#1a1206', bd: '#2b2b31' },
  light: { bg: '#ffffff', bg2: '', fg: '#6b7080', on: '#0f1218', act: '#e9edf8', acc: '#2f5fef', fab: '#2f5fef', fabfg: '#ffffff', bd: '#e2e5ec' },
};
const COLORS = [['bg', 'Fondo de la barra'], ['bg2', 'Degradado (2.º color)'], ['fg', 'Íconos y textos'], ['on', 'Ítem activo'], ['act', 'Fondo del indicador'], ['acc', 'Línea o punto activo'], ['fab', 'Botón especial: fondo'], ['fabfg', 'Botón especial: ícono'], ['bd', 'Borde']];

/* Familia 1 · «Qine Design»: píldora oscura con botón de color (naranja) */
const QC = {
  dark:  { bg: '#18181b', fg: '#9b9ba3', on: '#ffffff', act: '#3a3a40', acc: '#ffbf69', fab: '#ffbf69', fabfg: '#1c1305', bd: '#2c2c31' },
  light: { bg: '#141415', fg: '#a4a4ab', on: '#ffffff', act: '#3a3a3f', acc: '#ffbf69', fab: '#ffbf69', fabfg: '#1c1305', bd: '#141415' },
};
const QS = { layout: 'float', fit: 'hug', height: 60, radius: 30, itemRadius: 30, pad: 6, gap: 2, itemW: 56, icon: 21, font: 13, stroke: 1.7, labels: 'never', ind: 'pill', fill: 'solid', shadow: 'soft', border: 1, bottom: 14 };

/* Familia 2 · «UI/UX Magic Vibes»: barras con etiquetas, color de la app */
const MC = {
  dark:  { bg: '#14161b', fg: '#7d8394', on: '#7ea0ff', act: '#222a45', acc: '#4f7cff', fab: '#4f7cff', fabfg: '#ffffff', bd: '#272b34' },
  light: { bg: '#ffffff', fg: '#7b8194', on: '#2f5fef', act: '#e6edff', acc: '#2f5fef', fab: '#2f5fef', fabfg: '#ffffff', bd: '#e2e5ec' },
};
const MS = { layout: 'bar', fit: 'stretch', height: 62, radius: 0, itemRadius: 16, pad: 4, gap: 0, icon: 22, font: 10.5, stroke: 1.9, labels: 'always', ind: 'dot', fill: 'none', shadow: 'none', border: 1, bottom: 0, side: 0, fabSize: 56 };
const GRAD = (a, b) => { const c = { bg: a, bg2: b, fg: '#e6dcff', on: '#ffffff', act: '#ffffff', acc: '#ffffff', fab: '#ffffff', fabfg: a, bd: a }; return { dark: c, light: c }; };

/* group: '' original · q = Qine · m = Magic Vibes */
const PRESETS = [
  { id: 'original', group: '', name: 'Original de la app', hint: 'La barra que trae la app', s: {}, c: {} },
  // ——— Qine Design (8)
  { id: 'q1', group: 'q', name: 'Isla con botón central', hint: 'Píldora oscura y botón de color en el medio', s: { ...QS, fab: 'inside', fabSize: 46 }, c: QC },
  { id: 'q2', group: 'q', name: 'Fichas con botón', hint: 'Cuatro fichas unidas y un botón cuadrado', s: { ...QS, layout: 'tiles', height: 58, itemW: 58, radius: 24, itemRadius: 24, gap: 0, ind: 'none', fab: 'attached', fabSize: 58, fabRound: 38, fabGap: 0, shadow: 'none', border: 0 }, c: QC },
  { id: 'q3', group: 'q', name: 'Isla y botón aparte', hint: 'Píldora a la izquierda, botón redondo a la derecha', s: { ...QS, fab: 'detached', fabSize: 56 }, c: QC },
  { id: 'q4', group: 'q', name: 'Isla y botón aparte con texto', hint: 'El ítem activo muestra su nombre', s: { ...QS, fab: 'detached', fabSize: 56, labels: 'active', font: 14 }, c: QC },
  { id: 'q5', group: 'q', name: 'Isla con botón pegado', hint: 'El botón redondo toca el borde de la píldora', s: { ...QS, fab: 'attached', fabSize: 56, fabGap: -8 }, c: QC },
  { id: 'q6', group: 'q', name: 'Isla compacta', hint: 'Solo íconos, centrada', s: { ...QS }, c: QC },
  { id: 'q7', group: 'q', name: 'Isla con texto activo', hint: 'Ícono y nombre en el ítem activo', s: { ...QS, labels: 'active', font: 14 }, c: QC },
  { id: 'q8', group: 'q', name: 'Isla con título activo', hint: 'Solo el nombre en mayúsculas en el activo', s: { ...QS, labels: 'active', hideActiveIcon: true, upper: true, font: 12.5 }, c: QC },
  // ——— UI/UX Magic Vibes (11)
  { id: 'm1', group: 'm', name: 'Minimal limpia', hint: 'Barra simple con punto bajo el activo', s: { ...MS }, c: MC },
  { id: 'm2', group: 'm', name: 'Vidrio (glassmorphism)', hint: 'Translúcida y desenfocada', s: { ...MS, layout: 'float', radius: 28, height: 66, bottom: 12, glass: 40, blur: 24, shine: true, shadow: 'soft', borderAlpha: 35 },
    c: { dark: { bg: '#2b2f3d', fg: '#d9ddee', on: '#ffffff', act: '#ffffff', acc: '#ffffff', fab: '#ffffff', fabfg: '#2b2f3d', bd: '#ffffff' }, light: { bg: '#ffffff', fg: '#5a6075', on: '#2f5fef', act: '#ffffff', acc: '#2f5fef', fab: '#2f5fef', fabfg: '#ffffff', bd: '#ffffff' } } },
  { id: 'm3', group: 'm', name: 'Flotante con botón central', hint: 'Isla con botón elevado en el medio', s: { ...MS, layout: 'float', radius: 30, height: 66, bottom: 12, shadow: 'strong', ind: 'none', fab: 'raised', fabSize: 56, fabRaise: 24, fabLabel: true },
    c: { dark: { ...MC.dark, bg: '#1a1d23' }, light: MC.light } },
  { id: 'm4', group: 'm', name: 'Neumorfismo', hint: 'Relieve suave, el activo se hunde', s: { ...MS, layout: 'float', radius: 28, height: 66, bottom: 12, shadow: 'neu', border: 0, ind: 'pill', itemRadius: 20, pad: 6 },
    c: { dark: { ...MC.dark, bg: '#15171c', act: '#15171c', bd: '#15171c' }, light: { ...MC.light, bg: '#eef0f4', act: '#eef0f4', bd: '#eef0f4' } } },
  { id: 'm5', group: 'm', name: 'Píldora resaltada', hint: 'El activo con fondo suave', s: { ...MS, ind: 'pill', itemRadius: 18, pad: 6, height: 66 }, c: MC },
  { id: 'm6', group: 'm', name: 'Botón central con corte', hint: 'La barra se recorta alrededor del botón', s: { ...MS, radius: 24, height: 64, ind: 'none', shadow: 'none', fab: 'raised', fabSize: 58, fabRaise: 28, notch: true }, c: MC },
  { id: 'm7', group: 'm', name: 'Degradado intenso', hint: 'Violeta a rosa, botón blanco en el medio', s: { ...MS, radius: 26, height: 66, border: 0, shadow: 'glow', fab: 'inside', fabSize: 38, fabLabel: true }, c: GRAD('#6a4cff', '#e254c6') },
  { id: 'm8', group: 'm', name: 'Íconos de contorno', hint: 'Líneas finas y subrayado en el activo', s: { ...MS, stroke: 1.5, ind: 'underline' }, c: MC },
  { id: 'm9', group: 'm', name: 'Pestaña con indicador', hint: 'Línea sobre el ítem activo', s: { ...MS, ind: 'topbar' }, c: MC },
  { id: 'm10', group: 'm', name: 'Fondo curvo', hint: 'Isla con degradado violeta', s: { ...MS, layout: 'float', radius: 34, height: 68, bottom: 12, border: 0, shadow: 'strong' }, c: GRAD('#5d49f2', '#9461ff') },
  { id: 'm11', group: 'm', name: 'Dock estilo iOS', hint: 'Vidrio claro, activo en color', s: { ...MS, layout: 'float', radius: 30, height: 66, bottom: 12, glass: 62, blur: 26, shine: true, shadow: 'soft', ind: 'none', borderAlpha: 55 },
    c: { dark: { ...MC.dark, bg: '#2a2d37', fg: '#c9cee0' }, light: { ...MC.light, bg: '#ffffff', fg: '#6b7288' } } },
];

/* Valores permitidos (todo lo que llega de la nube o del usuario se valida contra esto) */
const ENUM = {
  layout: ['bar', 'float', 'tiles'], fit: ['stretch', 'hug'], labels: ['always', 'active', 'never'], ind: ['none', 'pill', 'underline', 'dot', 'topbar'],
  fill: ['none', 'tint', 'solid'], fab: ['none', 'inside', 'raised', 'attached', 'detached'], shadow: ['none', 'soft', 'strong', 'glow', 'neu'],
  anim: ['slide', 'spring', 'fade', 'none'], iconAnim: ['none', 'pop', 'bounce', 'wiggle', 'lift'], fabAnim: ['none', 'pulse', 'float'], enter: ['none', 'rise'],
};
const RANGE = {
  width: [260, 720], height: [40, 96], radius: [0, 48], itemRadius: [0, 40], pad: [0, 14], gap: [0, 16], itemW: [40, 80], bottom: [0, 36], side: [0, 36],
  icon: [16, 32], font: [8, 16], stroke: [1, 2.8], fabSize: [34, 76], fabRound: [20, 50], fabRaise: [0, 40], fabGap: [-24, 24],
  blur: [0, 40], glass: [10, 100], border: [0, 3], borderAlpha: [0, 100], actAlpha: [0, 100], angle: [0, 360], speed: [0, 700],
};

/* ═══════════════════════════ 2 · RESOLVER ═══════════════════════════ */

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const hex6 = (h) => { h = String(h || '#000000'); if (!HEX.test(h)) return '#000000'; return h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h.toLowerCase(); };
const rgba = (h, a) => { const n = parseInt(hex6(h).slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a, 0, 100) / 100})`; };
const canon = (s) => JSON.stringify(s, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const clone = (o) => JSON.parse(JSON.stringify(o));
const COLOR_KEYS = COLORS.map(([k]) => k);
const presetOf = (id) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];

/** Limpia unos ajustes guardados: solo claves conocidas y tipos correctos. */
function norm(s) {
  s = s && typeof s === 'object' ? s : {};
  const o = {};
  for (const k of Object.keys(BASE)) if (s.o && k in s.o && typeof s.o[k] === typeof BASE[k]) o[k] = s.o[k];
  const c = { dark: {}, light: {} };
  for (const th of ['dark', 'light']) for (const k of COLOR_KEYS) { const v = s.c?.[th]?.[k]; if (typeof v === 'string' && (v === '' || HEX.test(v))) c[th][k] = v; }
  return { v: 1, style: PRESETS.some((p) => p.id === s.style) ? s.style : 'original', o, c };
}

/** Estilo + ajustes → valores finales (e) y colores por tema (pal). */
function effective(S) {
  const preset = presetOf(S.style);
  const e = { ...BASE, ...preset.s, ...(S.o ?? {}) };
  for (const [k, list] of Object.entries(ENUM)) if (!list.includes(e[k])) e[k] = BASE[k];
  for (const [k, [a, b]] of Object.entries(RANGE)) e[k] = clamp(Number.isFinite(+e[k]) ? +e[k] : BASE[k], a, b);
  const pal = {};
  for (const th of ['dark', 'light']) pal[th] = { ...PAL[th], ...(preset.c?.[th] ?? {}), ...(S.c?.[th] ?? {}) };
  return { e, pal, preset };
}

/** Sombras por tema según el tipo elegido. */
function shadows(kind, th, p) {
  const d = th === 'dark';
  const table = {
    none: 'none',
    soft: d ? '0 8px 24px rgba(0,0,0,.45)' : '0 8px 24px rgba(20,30,60,.16)',
    strong: d ? '0 14px 38px rgba(0,0,0,.6)' : '0 14px 38px rgba(20,30,60,.26)',
    glow: `0 6px 30px ${rgba(p.acc === '#ffffff' ? p.bg : p.acc, 0.55)}`,
    neu: d ? '7px 7px 16px rgba(0,0,0,.6), -5px -5px 14px rgba(255,255,255,.05)' : '8px 8px 18px rgba(30,40,70,.18), -8px -8px 18px rgba(255,255,255,.95)',
  };
  const ash = kind === 'neu' ? (d ? 'inset 4px 4px 10px rgba(0,0,0,.55), inset -3px -3px 8px rgba(255,255,255,.04)' : 'inset 4px 4px 9px rgba(30,40,70,.18), inset -4px -4px 9px rgba(255,255,255,.95)') : 'none';
  const fsh = kind === 'none' ? 'none' : kind === 'neu' ? (d ? '4px 4px 10px rgba(0,0,0,.55)' : '4px 4px 10px rgba(30,40,70,.2)') : `0 8px 20px ${rgba(p.fab, 0.4)}`;
  return { sh: table[kind] ?? 'none', ash, fsh };
}

/** Todas las variables CSS que usa style.css. */
function varsFor(e, pal, fabMode) {
  const v = {
    '--nx-h': e.height + 'px', '--nx-r': e.radius + 'px', '--nx-ir': e.itemRadius + 'px', '--nx-pad': e.pad + 'px', '--nx-gap': e.gap + 'px',
    '--nx-px': Math.max(4, Math.round((e.itemW - e.icon) / 2)) + 'px', '--nx-ico': e.icon + 'px', '--nx-fs': e.font + 'px', '--nx-sw': String(e.stroke),
    '--nx-w': e.width + 'px', '--nx-bottom': e.bottom + 'px', '--nx-side': e.side + 'px',
    '--nx-fab': e.fabSize + 'px', '--nx-fr': e.fabRound + '%', '--nx-raise': e.fabRaise + 'px', '--nx-fabgap': e.fabGap + 'px',
    '--nx-bw': e.border + 'px', '--nx-blur': e.blur + 'px', '--nx-dur': e.speed + 'ms',
  };
  const reserve = (e.layout === 'bar' ? e.height + 6 : e.height + e.bottom + 10) + (fabMode === 'raised' ? Math.max(0, e.fabRaise - 12) : 0) + Math.max(0, e.fabSize - e.height);
  v['--nx-reserve'] = reserve + 'px';
  for (const [th, t] of [['dark', 'd'], ['light', 'l']]) {
    const p = pal[th];
    const bgA = (c) => rgba(c, e.glass);
    v[`--nx${t}-bg`] = p.bg2 ? `linear-gradient(${e.angle}deg, ${bgA(p.bg)}, ${bgA(p.bg2)})` : bgA(p.bg);
    v[`--nx${t}-fg`] = hex6(p.fg); v[`--nx${t}-on`] = hex6(p.on); v[`--nx${t}-acc`] = hex6(p.acc);
    v[`--nx${t}-act`] = rgba(p.act, e.actAlpha); v[`--nx${t}-bd`] = rgba(p.bd, e.borderAlpha);
    v[`--nx${t}-fab`] = hex6(p.fab); v[`--nx${t}-fabfg`] = hex6(p.fabfg); v[`--nx${t}-fring`] = rgba(p.fab, 45);
    const s = shadows(e.shadow, th, p);
    v[`--nx${t}-sh`] = s.sh; v[`--nx${t}-ash`] = s.ash; v[`--nx${t}-fsh`] = s.fsh;
  }
  return v;
}

/* ═══════════════════════════ 3 · BARRA ═══════════════════════════ */

/** Pestañas de la app: se leen de la barra original (que queda oculta pero sigue existiendo y actualizándose). */
function readTabs(api) {
  const found = [...document.querySelectorAll('#dock .dock__item')].map((a) => ({
    id: a.dataset.nav || '', href: a.getAttribute('href') || '#/', label: (a.querySelector('.dock__item__label')?.textContent || a.dataset.nav || '').trim(),
    svg: a.querySelector('svg')?.outerHTML || '', active: a.classList.contains('is-active'),
  })).filter((t) => t.id);
  if (found.length) return found;
  return [['home', 'Inicio', 'home'], ['matches', 'Partidos', 'calendar'], ['standings', 'Tabla', 'list'], ['predictions', 'Pronósticos', 'target'], ['news', 'Noticias', 'newspaper']]
    .map(([id, label, ic], i) => ({ id, href: '#/' + id, label, svg: api.icon(ic, 22), active: i === 0 }));
}

/** Dibuja (o actualiza) una barra dentro de `nav`.  o: { live, pv, still, active }.  Devuelve true si rehizo el HTML. */
function paintNav(api, nav, E, tabs, o = {}) {
  const { e, pal } = E;
  const fabTab = e.fab !== 'none' ? (tabs.find((t) => t.id === e.fabId) ?? tabs[tabs.length - 1]) : null;
  const mode = fabTab ? e.fab : 'none';
  const inBar = mode === 'inside' || mode === 'raised';
  const key = tabs.map((t) => t.id).join(',') + '|' + mode + '|' + (fabTab ? fabTab.id : '') + '|' + (o.live ? 'L' : 'P');
  let rebuilt = false;
  if (nav._key !== key) {
    const rest = tabs.filter((t) => t !== fabTab);
    const seq = rest.slice();
    if (fabTab && inBar) seq.splice(Math.floor(rest.length / 2), 0, fabTab);
    const item = (t, cls) => {
      const inner = `<span class="nx__ico">${t.svg}</span><span class="nx__lbl">${api.esc(t.label)}</span>`;
      return o.live
        ? `<a class="nx__item ${cls}" href="${api.esc(t.href)}" data-nav="${api.esc(t.id)}" aria-label="${api.esc(t.label)}" title="${api.esc(t.label)}">${inner}</a>`
        : `<div class="nx__item ${cls}" data-pid="${api.esc(t.id)}" role="button" aria-label="${api.esc(t.label)}">${inner}</div>`;
    };
    nav.innerHTML = `<div class="nx__row"><div class="nx__bar"><i class="nx__ind"></i>${seq.map((t) => item(t, t === fabTab ? 'nx__item--fab' : '')).join('')}</div>${fabTab && !inBar ? item(fabTab, 'nx__item--fab nx__item--solo') : ''}</div>`;
    nav._key = key;
    rebuilt = true;
  }
  const d = nav.dataset;
  d.layout = e.layout; d.fit = e.layout === 'tiles' ? 'hug' : e.layout === 'bar' ? 'stretch' : e.fit;
  d.labels = e.labels; d.ind = e.ind; d.fill = e.fill; d.fab = mode;
  d.case = e.upper ? 'upper' : ''; d.actico = e.hideActiveIcon && e.labels === 'active' ? 'hide' : '';
  d.shine = e.shine ? '1' : '0'; d.notch = e.notch && mode === 'raised' ? '1' : '0'; d.fabLabel = e.fabLabel ? '1' : '0';
  d.anim = o.still ? 'none' : e.anim; d.iconAnim = o.still ? 'none' : e.iconAnim; d.fabAnim = o.still ? 'none' : e.fabAnim; d.press = e.press && !o.still ? '1' : '0';
  if (o.pv) d.pv = o.pv;
  const vars = varsFor(e, pal, mode);
  const target = o.live ? document.documentElement : nav;
  for (const [k, val] of Object.entries(vars)) target.style.setProperty(k, val);
  nav._vars = Object.keys(vars);
  nav._dur = e.speed;
  if (!o.live) for (const it of nav.querySelectorAll('.nx__item')) it.classList.toggle('is-active', it.dataset.pid === o.active);
  else if (rebuilt) for (const t of tabs) nav.querySelector(`[data-nav="${CSS.escape(t.id)}"]`)?.classList.toggle('is-active', !!t.active);
  return rebuilt;
}

/** Posiciona el indicador deslizante bajo el ítem activo. */
function place(nav) {
  const bar = nav.querySelector('.nx__bar'), ind = nav.querySelector('.nx__ind');
  if (!bar || !ind) return;
  const kind = nav.dataset.ind;
  const act = bar.querySelector('.nx__item.is-active:not(.nx__item--fab)');
  if (!act || kind === 'none' || nav.dataset.layout === 'tiles' || !act.offsetWidth) { ind.style.opacity = '0'; return; }
  const x = act.offsetLeft, y = act.offsetTop, w = act.offsetWidth, h = act.offsetHeight, H = bar.clientHeight;
  let ix = x, iy = y, iw = w, ih = h;
  if (kind === 'underline') { iw = 22; ih = 3; ix = x + (w - iw) / 2; iy = H - 8; }
  else if (kind === 'dot') { iw = 5; ih = 5; ix = x + (w - iw) / 2; iy = H - 11; }
  else if (kind === 'topbar') { iw = Math.round(w * 0.5); ih = 3; ix = x + (w - iw) / 2; iy = 0; }
  const first = !ind._ready;
  if (first) ind.style.transition = 'none';
  const s = ind.style;
  s.setProperty('--ix', ix + 'px'); s.setProperty('--iy', iy + 'px'); s.setProperty('--iw', iw + 'px'); s.setProperty('--ih', ih + 'px'); s.opacity = '1';
  if (first) { void ind.offsetWidth; ind.style.transition = ''; ind._ready = true; }
}
/** Sigue al ítem activo mientras se anima su ancho (etiqueta que aparece/desaparece). */
function track(nav) {
  cancelAnimationFrame(nav._raf);
  const end = performance.now() + (nav._dur || 280) + 140;
  const step = () => { place(nav); if (performance.now() < end) nav._raf = requestAnimationFrame(step); };
  step();
}
function pop(nav) { const ind = nav.querySelector('.nx__ind'); if (!ind || nav.dataset.anim !== 'fade') return; ind.classList.remove('is-pop'); void ind.offsetWidth; ind.classList.add('is-pop'); }

/* ═══════════════════════════ 4 + 5 · APLICAR y ESTUDIO ═══════════════════════════ */

export default async function (api) {
  const root = document.documentElement;
  const esc = api.esc;
  let saved = norm(api.settings);   // lo publicado (lo que ven todos)
  let draft = null;                 // cambios sin guardar (solo en este dispositivo)
  let testing = false;
  const current = () => draft ?? saved;
  const isDirty = () => !!draft && canon(norm(draft)) !== canon(saved);

  /* ——— 4 · APLICAR: la barra viva ——— */
  const L = { nav: null, eff: null, mo: null, ro: null, dmo: null, vars: [] };

  function removeLive() {
    L.mo?.disconnect(); L.ro?.disconnect();
    L.nav?.remove();
    for (const k of L.vars) root.style.removeProperty(k);
    root.removeAttribute('data-nx');
    L.nav = null; L.vars = []; L.eff = null;
  }
  function observeLive() {
    L.mo?.disconnect(); L.ro?.disconnect();
    const bar = L.nav.querySelector('.nx__bar');
    L.mo = new MutationObserver((recs) => { if (!recs.some((r) => r.target.classList?.contains('nx__item'))) return; pop(L.nav); track(L.nav); });
    L.mo.observe(bar, { subtree: true, attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) { L.ro = new ResizeObserver(() => place(L.nav)); L.ro.observe(bar); }
  }
  function paintLive() {
    const S = current();
    if (S.style === 'original') { removeLive(); return; }
    const tabs = readTabs(api);
    if (!tabs.length) return;
    const E = effective(S);
    L.eff = E.e;
    let fresh = false;
    if (!L.nav) {
      const nav = document.createElement('nav');
      nav.className = 'nx nx--live is-enter';
      nav.setAttribute('aria-label', 'Navegación principal');
      nav.addEventListener('animationend', (ev) => { if (ev.target === nav) nav.classList.remove('is-enter'); });
      api.host.appendChild(nav);
      L.nav = nav; fresh = true;
      if (E.e.enter === 'none') nav.classList.remove('is-enter');
    }
    const rebuilt = paintNav(api, L.nav, E, tabs, { live: true });
    L.vars = L.nav._vars;
    root.dataset.nx = '1';
    if (rebuilt || fresh) observeLive();
    requestAnimationFrame(() => track(L.nav));
  }
  api.cleanup(removeLive);

  // Si la app vuelve a dibujar su barra (cambian las secciones), la nuestra se actualiza.
  const dock = document.getElementById('dock');
  if (dock) { L.dmo = new MutationObserver(() => { if (L.nav) paintLive(); }); L.dmo.observe(dock, { childList: true, subtree: true }); api.cleanup(() => L.dmo.disconnect()); }
  api.on('route', () => { L.nav?.removeAttribute('data-hide'); if (L.nav) { pop(L.nav); track(L.nav); } updateChip(); });
  api.listen(window, 'resize', () => { if (L.nav) place(L.nav); });
  // «Ocultar al bajar»: se esconde al desplazar hacia abajo y vuelve al subir.
  let lastY = window.scrollY;
  api.listen(window, 'scroll', () => {
    if (!L.nav) return;
    if (!L.eff?.autoHide) { L.nav.removeAttribute('data-hide'); return; }
    const y = window.scrollY, dy = y - lastY;
    if (Math.abs(dy) < 8) return;
    L.nav.dataset.hide = dy > 0 && y > 120 ? '1' : '';
    lastY = y;
  }, { passive: true });
  if (document.fonts?.ready) document.fonts.ready.then(() => { if (L.nav) place(L.nav); });

  paintLive();

  // Cuando un admin guarda (desde este u otro dispositivo) los ajustes llegan acá sin reiniciar el proyecto.
  api.onSettings((s) => {
    saved = norm(s);
    if (draft && canon(norm(draft)) === canon(saved)) draft = null;
    paintLive(); refreshStudio();
  });

  /* ——— 5 · ESTUDIO: pestaña «Navegación» del panel de admin ——— */
  const el = api.adminTab({ label: 'Navegación', icon: 'smartphone', group: 'Personalizar', onShow: () => { testing = false; build(); refreshStudio(); updateChip(); } });
  let built = false, pv = root.dataset.theme === 'light' ? 'light' : 'dark', previewActive = '', pasteOpen = false;
  const openSecs = new Set(['forma']);

  const SECTIONS = [
    { id: 'forma', title: 'Forma y tamaño', rows: [
      { k: 'layout', t: 'sel', l: 'Tipo de barra', o: [['bar', 'Pegada al borde (barra completa)'], ['float', 'Flotante (isla)'], ['tiles', 'Fichas separadas']] },
      { k: 'fit', t: 'sel', l: 'Ancho de la barra', o: [['stretch', 'Estirada (todo el ancho)'], ['hug', 'Ajustada a su contenido']], s: (e) => e.layout === 'float' },
      { k: 'height', t: 'rng', l: 'Altura', min: 40, max: 96, step: 1, u: 'px' },
      { k: 'width', t: 'rng', l: 'Ancho máximo (tablets)', min: 260, max: 720, step: 10, u: 'px', s: (e) => e.layout === 'float' && e.fit !== 'hug' },
      { k: 'radius', t: 'rng', l: 'Redondeo de la barra', min: 0, max: 48, step: 1, u: 'px' },
      { k: 'itemRadius', t: 'rng', l: 'Redondeo del indicador / ítems', min: 0, max: 40, step: 1, u: 'px' },
      { k: 'pad', t: 'rng', l: 'Relleno interno', min: 0, max: 14, step: 1, u: 'px', s: (e) => e.layout !== 'tiles' },
      { k: 'gap', t: 'rng', l: 'Separación entre ítems', min: 0, max: 16, step: 1, u: 'px' },
      { k: 'itemW', t: 'rng', l: 'Ancho de cada ítem', min: 40, max: 80, step: 1, u: 'px', s: (e) => e.layout === 'tiles' || (e.layout === 'float' && e.fit === 'hug') },
      { k: 'bottom', t: 'rng', l: 'Distancia al borde inferior', min: 0, max: 36, step: 1, u: 'px', s: (e) => e.layout !== 'bar' },
      { k: 'side', t: 'rng', l: 'Margen lateral', min: 0, max: 36, step: 1, u: 'px', s: (e) => e.layout !== 'bar' },
    ] },
    { id: 'iconos', title: 'Íconos, etiquetas y estado activo', rows: [
      { k: 'icon', t: 'rng', l: 'Tamaño de los íconos', min: 16, max: 32, step: 1, u: 'px' },
      { k: 'stroke', t: 'rng', l: 'Grosor de la línea de los íconos', min: 1, max: 2.8, step: 0.1, u: '' },
      { k: 'labels', t: 'sel', l: 'Etiquetas (nombres)', o: [['always', 'Siempre visibles'], ['active', 'Solo en la sección activa'], ['never', 'Nunca (solo íconos)']] },
      { k: 'font', t: 'rng', l: 'Tamaño del texto', min: 8, max: 16, step: 0.5, u: 'px', s: (e) => e.labels !== 'never' },
      { k: 'upper', t: 'tog', l: 'Texto en MAYÚSCULAS', s: (e) => e.labels !== 'never' },
      { k: 'hideActiveIcon', t: 'tog', l: 'Ocultar el ícono del activo (solo texto)', s: (e) => e.labels === 'active' },
      { k: 'ind', t: 'sel', l: 'Indicador del ítem activo', o: [['pill', 'Píldora o círculo de fondo'], ['underline', 'Subrayado'], ['dot', 'Punto'], ['topbar', 'Línea superior'], ['none', 'Ninguno (solo color)']], s: (e) => e.layout !== 'tiles' },
      { k: 'fill', t: 'sel', l: 'Relleno del ícono activo', o: [['none', 'Sin relleno (solo contorno)'], ['tint', 'Relleno suave'], ['solid', 'Relleno sólido']] },
    ] },
    { id: 'estilos-fab', title: 'Botón especial (una sección destacada)', rows: [
      { k: 'fab', t: 'sel', l: 'Cómo se muestra', o: [['none', 'Sin botón especial'], ['inside', 'Dentro de la barra, en el medio'], ['raised', 'Elevado, saliendo de la barra'], ['attached', 'Aparte, pegado a la barra'], ['detached', 'Aparte, en el extremo derecho']] },
      { k: 'fabId', t: 'tabs', l: 'Qué sección es', s: (e) => e.fab !== 'none' },
      { k: 'fabSize', t: 'rng', l: 'Tamaño del botón', min: 34, max: 76, step: 1, u: 'px', s: (e) => e.fab !== 'none' },
      { k: 'fabRound', t: 'rng', l: 'Forma (cuadrado ↔ círculo)', min: 20, max: 50, step: 1, u: '%', s: (e) => e.fab !== 'none' },
      { k: 'fabRaise', t: 'rng', l: 'Cuánto sobresale', min: 0, max: 40, step: 1, u: 'px', s: (e) => e.fab === 'raised' },
      { k: 'notch', t: 'tog', l: 'Recortar la barra alrededor del botón', s: (e) => e.fab === 'raised' },
      { k: 'fabGap', t: 'rng', l: 'Separación con la barra (negativo = se superpone)', min: -24, max: 24, step: 1, u: 'px', s: (e) => e.fab === 'attached' },
      { k: 'fabLabel', t: 'tog', l: 'Mostrar su nombre debajo', s: (e) => e.fab === 'inside' || e.fab === 'raised' },
    ] },
    { id: 'efectos', title: 'Vidrio, sombras y bordes', rows: [
      { k: 'blur', t: 'rng', l: 'Desenfoque del fondo (blur)', min: 0, max: 40, step: 1, u: 'px' },
      { k: 'glass', t: 'rng', l: 'Opacidad del fondo (menos = más transparente)', min: 10, max: 100, step: 1, u: '%' },
      { k: 'shine', t: 'tog', l: 'Brillo de vidrio en el borde' },
      { k: 'shadow', t: 'sel', l: 'Sombra', o: [['none', 'Sin sombra'], ['soft', 'Suave'], ['strong', 'Fuerte'], ['glow', 'Resplandor de color'], ['neu', 'Relieve (neumorfismo)']] },
      { k: 'border', t: 'rng', l: 'Grosor del borde', min: 0, max: 3, step: 1, u: 'px' },
      { k: 'borderAlpha', t: 'rng', l: 'Opacidad del borde', min: 0, max: 100, step: 1, u: '%' },
      { k: 'actAlpha', t: 'rng', l: 'Opacidad del fondo del indicador', min: 0, max: 100, step: 1, u: '%' },
      { k: 'angle', t: 'rng', l: 'Ángulo del degradado', min: 0, max: 360, step: 5, u: '°', s: (e, p) => !!p.bg2 },
    ], note: true },
    { id: 'anim', title: 'Animaciones', rows: [
      { k: 'anim', t: 'sel', l: 'Movimiento del indicador', o: [['slide', 'Deslizar'], ['spring', 'Rebote elástico'], ['fade', 'Aparecer'], ['none', 'Sin animación']] },
      { k: 'speed', t: 'rng', l: 'Velocidad (menos = más rápido)', min: 0, max: 700, step: 10, u: 'ms' },
      { k: 'iconAnim', t: 'sel', l: 'Animación del ícono al activarse', o: [['pop', 'Agrandar'], ['bounce', 'Salto'], ['wiggle', 'Giro'], ['lift', 'Elevar'], ['none', 'Ninguna']] },
      { k: 'press', t: 'tog', l: 'Efecto al tocar (se achica un poco)' },
      { k: 'fabAnim', t: 'sel', l: 'Animación del botón especial', o: [['none', 'Ninguna'], ['pulse', 'Pulso'], ['float', 'Flotar']], s: (e) => e.fab !== 'none' },
      { k: 'enter', t: 'sel', l: 'Entrada al abrir la app', o: [['rise', 'Sube desde abajo'], ['none', 'Sin animación']] },
      { k: 'autoHide', t: 'tog', l: 'Ocultar al bajar y mostrar al subir' },
    ] },
  ];

  const fmt = (v, u, step) => Number(v).toFixed(Number(step) < 1 ? 1 : 0) + (u || '');
  const tabsNow = () => readTabs(api);

  function ctl(r, E, tabs) {
    const v = E.e[r.k];
    if (r.t === 'rng') return `<label class="nxs__f"><span>${r.l}<b data-v="${r.k}">${fmt(v, r.u, r.step)}</b></span><input type="range" data-k="${r.k}" data-u="${r.u}" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}"></label>`;
    if (r.t === 'tog') return `<label class="nxs__tog"><span>${r.l}</span><input type="checkbox" data-k="${r.k}" ${v ? 'checked' : ''}></label>`;
    const opts = r.t === 'tabs' ? tabs.map((t) => [t.id, t.label]) : r.o;
    const cur = r.t === 'tabs' && !tabs.some((t) => t.id === v) ? (tabs[tabs.length - 1]?.id ?? '') : String(v);
    return `<label class="nxs__f"><span>${r.l}</span><select data-k="${r.k}">${opts.map(([val, lab]) => `<option value="${esc(val)}" ${val === cur ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select></label>`;
  }
  function colorsHtml(E) {
    const p = E.pal[pv], ov = current().c?.[pv] ?? {};
    const rows = COLORS.map(([k, l]) => {
      if (k === 'bg2' && !p.bg2) return `<div class="nxs__c"><span>${l}</span><button type="button" data-nxs-act="grad-on">Activar</button></div>`;
      const reset = ov[k] !== undefined ? `<button type="button" data-nxs-cr="${pv}.${k}">${k === 'bg2' ? 'Quitar' : 'Restaurar'}</button>` : '';
      return `<div class="nxs__c"><input type="color" data-ck="${pv}.${k}" value="${hex6(p[k])}" aria-label="${l}"><span>${l}</span>${reset}</div>`;
    }).join('');
    return `<p class="nxs__hint">Estás editando los colores del tema <b>${pv === 'dark' ? 'oscuro' : 'claro'}</b>. Cambiá de tema con el selector de arriba: cada tema tiene sus propios colores.</p><div class="nxs__cols">${rows}</div>`;
  }
  function controlsHtml() {
    const E = effective(current()), tabs = tabsNow();
    const orig = current().style === 'original';
    if (orig) return `<div class="nxs__note">Estás usando la <b>barra original</b> de la app. Elegí un estilo de la galería para poder ajustarlo.</div>`;
    const perf = root.dataset.perf || 'light';
    const perfTxt = { eco: 'ECO: en este dispositivo no se ve el desenfoque, las sombras ni las animaciones.', balanced: 'BALANCED: el desenfoque se limita a 12 px en este dispositivo.', ultra: 'ULTRA: se ve todo, con el desenfoque completo.' }[perf] ?? '';
    const secs = SECTIONS.map((s) => {
      const rows = s.rows.filter((r) => !r.s || r.s(E.e, E.pal[pv])).map((r) => ctl(r, E, tabs)).join('');
      return `<details class="nxs__acc" data-sec="${s.id}" ${openSecs.has(s.id) ? 'open' : ''}><summary>${s.title}</summary><div class="nxs__body">${rows}${s.note ? `<p class="nxs__hint">Perfil de rendimiento de este dispositivo — ${perfTxt} Cada usuario usa el suyo, así que un estilo muy pesado se ve más liviano en celulares de gama baja.</p>` : ''}</div></details>`;
    }).join('');
    return secs + `<details class="nxs__acc" data-sec="colores" ${openSecs.has('colores') ? 'open' : ''}><summary>Colores</summary><div class="nxs__body">${colorsHtml(E)}</div></details>`;
  }

  function build() {
    if (built) return;
    built = true;
    el.innerHTML = `<div class="nxs">
      <div class="nxs__sticky">
        <button type="button" class="nxs__btn" data-nxs-act="toggle-preview">Ocultar vista previa</button>
        <div class="nxs__stage" data-nxs-stage data-pv="${pv}"><div class="nxs__lines"><i></i><i></i><i></i><i></i></div><div class="nx nx--static" data-nxs-prev></div></div>
        <div class="nxs__bar">
          <div class="nxs__seg" role="group" aria-label="Tema de la vista previa"><button type="button" data-nxs-pv="dark">Oscuro</button><button type="button" data-nxs-pv="light">Claro</button></div>
          <span class="nxs__state" data-nxs-state></span>
          <button type="button" class="nxs__btn" data-nxs-act="test">${api.icon('play', 15)} Probar en la app</button>
          <button type="button" class="nxs__btn nxs__btn--primary" data-nxs-act="save">${api.icon('check', 15)} Guardar para todos</button>
        </div>
      </div>
      <div class="nxs__note" data-nxs-where></div>
      <section class="nxs__sec"><h3>Estilos</h3><small>Tocá uno para elegirlo. Podés tocar los íconos de la vista previa de arriba para ver cómo se anima.</small><div class="nxs__grid" data-nxs-grid></div></section>
      <section class="nxs__sec" data-nxs-controls></section>
      <section class="nxs__sec"><h3>Herramientas</h3>
        <div class="nxs__tools">
          <button type="button" class="nxs__btn" data-nxs-act="reset">Restablecer ajustes del estilo</button>
          <button type="button" class="nxs__btn" data-nxs-act="discard">Descartar cambios sin guardar</button>
          <button type="button" class="nxs__btn" data-nxs-act="copy">Copiar configuración</button>
          <button type="button" class="nxs__btn" data-nxs-act="paste">Pegar configuración</button>
        </div>
        <div data-nxs-paste hidden><textarea spellcheck="false" placeholder="Pegá acá la configuración copiada"></textarea><div class="nxs__tools"><button type="button" class="nxs__btn nxs__btn--primary" data-nxs-act="paste-apply">Aplicar</button></div></div>
      </section>
    </div>`;
    el.addEventListener('click', onClick);
    el.addEventListener('input', onInput);
    el.addEventListener('change', onChange);
    if (window.ResizeObserver) new ResizeObserver(() => scaleThumbs()).observe(el.querySelector('[data-nxs-grid]'));
  }

  /* ——— dibujo del estudio ——— */
  const $ = (s) => el.querySelector(s);
  function paintStage() {
    const nav = $('[data-nxs-prev]');
    if (!nav) return;
    const tabs = tabsNow();
    if (!tabs.some((t) => t.id === previewActive)) previewActive = tabs.find((t) => t.active)?.id ?? tabs[0]?.id ?? '';
    const S = current();
    $('[data-nxs-stage]').dataset.pv = pv;
    if (S.style === 'original') { nav._key = ''; nav.innerHTML = '<div class="nxs__orig">Barra original de la app (sin personalizar)</div>'; return; }
    paintNav(api, nav, effective(S), tabs, { pv, active: previewActive });
    nav.querySelector('.nx__bar') && (pop(nav), track(nav));
  }
  function scaleThumbs() {
    const g = $('[data-nxs-grid]'); const t = g?.querySelector('.nxs__thumb');
    if (!g || !t || !t.clientWidth) return;
    g.style.setProperty('--nxs-s', (t.clientWidth / 380).toFixed(3));
  }
  function paintGallery() {
    const grid = $('[data-nxs-grid]');
    if (!grid) return;
    const tabs = tabsNow(), cur = current().style;
    let last = null;
    const GH = { '': '', q: 'Estilo píldora oscura (diseño Qine Design)', m: 'Estilo clásico (diseño UI/UX Magic Vibes)' };
    grid.innerHTML = PRESETS.map((p) => {
      const head = p.group !== last && GH[p.group] ? `<h4 class="nxs__gh">${GH[p.group]}</h4>` : '';
      last = p.group;
      const tag = saved.style === p.id ? '<span class="nxs__tag">Publicado</span>' : '';
      return `${head}<button type="button" class="nxs__card ${cur === p.id ? 'is-on' : ''}" data-nxs-style="${p.id}" aria-pressed="${cur === p.id}"><div class="nxs__thumb" data-pv="${pv}">${p.id === 'original' ? '<div class="nxs__orig">Barra original de la app</div>' : `<div class="nxs__scale"><div class="nx nx--static" data-thumb="${p.id}"></div></div>`}</div><b>${esc(p.name)}${tag}</b><small>${esc(p.hint)}</small></button>`;
    }).join('');
    for (const nav of grid.querySelectorAll('[data-thumb]')) {
      paintNav(api, nav, effective({ style: nav.dataset.thumb, o: {}, c: {} }), tabs, { pv, still: true, active: tabs[0]?.id });
      place(nav);
    }
    scaleThumbs();
  }
  function renderControls() {
    const box = $('[data-nxs-controls]');
    if (!box) return;
    for (const d of box.querySelectorAll('details[data-sec]')) d.open ? openSecs.add(d.dataset.sec) : openSecs.delete(d.dataset.sec);
    box.innerHTML = `<h3>Ajustes</h3>` + controlsHtml();
  }
  function paintBar() {
    const st = $('[data-nxs-state]');
    if (!st) return;
    const dirty = isDirty();
    st.classList.toggle('is-dirty', dirty);
    st.textContent = dirty ? 'Borrador sin guardar' : saved.style === 'original' ? 'Publicado: barra original' : 'Publicado: ' + presetOf(saved.style).name;
    el.querySelectorAll('[data-nxs-pv]').forEach((b) => b.classList.toggle('is-on', b.dataset.nxsPv === pv));
    const w = $('[data-nxs-where]');
    w.classList.remove('is-warn');
    w.textContent = api.shared() ? 'Al tocar «Guardar para todos» el estilo queda en la nube: todos los usuarios lo ven la próxima vez que abran la app (o al volver a ella).' : 'Todavía no hay nube conectada (Supabase + migración 004): lo que guardes queda solo en este dispositivo.';
    if (!api.shared()) w.classList.add('is-warn');
    const sv = $('[data-nxs-act="save"]'); if (sv) sv.disabled = !dirty;
    const ds = $('[data-nxs-act="discard"]'); if (ds) ds.disabled = !dirty;
  }
  function refreshStudio() { if (!built) return; paintBar(); paintStage(); paintGallery(); renderControls(); }

  /* ——— cambios ——— */
  function ensureDraft() { if (!draft) draft = clone(saved); draft.o ??= {}; draft.c ??= { dark: {}, light: {} }; return draft; }
  function settle() { if (draft && canon(norm(draft)) === canon(saved)) draft = null; }
  function commit() { settle(); paintLive(); paintStage(); paintBar(); updateChip(); }
  function setO(k, v) {
    const S = ensureDraft();
    const base = { ...BASE, ...presetOf(S.style).s };
    if (v === base[k]) delete S.o[k]; else S.o[k] = v;
    commit();
  }
  function setC(th, k, v) {
    const S = ensureDraft();
    const base = { ...PAL[th], ...(presetOf(S.style).c?.[th] ?? {}) };
    S.c[th] ??= {};
    if (v === base[k]) delete S.c[th][k]; else S.c[th][k] = v;
    commit();
  }
  function pickStyle(id) { draft = { v: 1, style: id, o: {}, c: { dark: {}, light: {} } }; settle(); commit(); paintGallery(); renderControls(); }

  /* ——— eventos ——— */
  function onClick(ev) {
    const t = ev.target.closest('button, [data-pid]');
    if (!t || !el.contains(t)) return;
    if (t.dataset.pid) { if (t.closest('[data-nxs-prev]')) { previewActive = t.dataset.pid; paintStage(); } return; }
    if (t.dataset.nxsStyle) return pickStyle(t.dataset.nxsStyle);
    if (t.dataset.nxsPv) { pv = t.dataset.nxsPv; paintBar(); paintStage(); paintGallery(); renderControls(); return; }
    if (t.dataset.nxsCr) { const [th, k] = t.dataset.nxsCr.split('.'); const S = ensureDraft(); delete S.c[th]?.[k]; commit(); renderControls(); return; }
    const act = t.dataset.nxsAct;
    if (act) action(act);
  }
  function onInput(ev) {
    const t = ev.target;
    if (t.dataset.k && t.type === 'range') {
      const v = Number(t.value); setO(t.dataset.k, v);
      const b = el.querySelector(`[data-v="${t.dataset.k}"]`); if (b) b.textContent = fmt(v, t.dataset.u, t.step);
    } else if (t.dataset.ck) { const [th, k] = t.dataset.ck.split('.'); setC(th, k, hex6(t.value)); }
  }
  function onChange(ev) {
    const t = ev.target;
    if (t.dataset.k && t.type !== 'range') { setO(t.dataset.k, t.type === 'checkbox' ? t.checked : t.value); renderControls(); }
    else if (t.dataset.ck) renderControls();
  }
  async function action(a) {
    if (a === 'toggle-preview') {
      const stage = $('[data-nxs-stage]');
      stage.hidden = !stage.hidden;
      $('[data-nxs-act="toggle-preview"]').textContent = stage.hidden ? 'Mostrar vista previa' : 'Ocultar vista previa';
      if (!stage.hidden) paintStage();
      return;
    }
    if (a === 'test') { testing = true; api.navigate('/'); api.timeout(updateChip, 250); return; }
    if (a === 'save') return save();
    if (a === 'discard') { draft = null; commit(); refreshStudio(); return; }
    if (a === 'reset') { const S = ensureDraft(); S.o = {}; S.c = { dark: {}, light: {} }; commit(); renderControls(); api.toast('Ajustes del estilo restablecidos', 'success'); return; }
    if (a === 'grad-on') { const E = effective(current()); setC(pv, 'bg2', E.pal[pv].bg); renderControls(); return; }
    if (a === 'copy') {
      const txt = JSON.stringify(norm(current()));
      try { await navigator.clipboard.writeText(txt); api.toast('Configuración copiada', 'success'); }
      catch { pasteOpen = true; $('[data-nxs-paste]').hidden = false; const ta = $('[data-nxs-paste] textarea'); ta.value = txt; ta.select(); api.toast('Copiala desde el cuadro de abajo', 'info'); }
      return;
    }
    if (a === 'paste') { pasteOpen = !pasteOpen; $('[data-nxs-paste]').hidden = !pasteOpen; return; }
    if (a === 'paste-apply') {
      try { const o = JSON.parse($('[data-nxs-paste] textarea').value); draft = norm(o); settle(); commit(); refreshStudio(); api.toast('Configuración aplicada (todavía sin guardar)', 'success'); }
      catch { api.toast('Eso no parece una configuración válida.', 'error'); }
    }
  }
  async function save() {
    if (!isDirty()) return;
    const ok = await api.confirm('¿Aplicar esta navegación a TODOS los usuarios? La verán la próxima vez que abran la app.', { confirm: 'Guardar para todos' });
    if (!ok) return;
    try {
      const next = norm(draft);
      await api.saveSettings(next);
      saved = next; draft = null;
      commit(); refreshStudio();
      api.toast(api.shared() ? 'Publicado: lo verán todos los usuarios' : 'Guardado en este dispositivo', 'success');
    } catch (e) { api.toast(e.message || 'No se pudo guardar', 'error', 5000); }
  }

  /* ——— aviso flotante: borrador sin guardar / probando ——— */
  const chip = document.createElement('div');
  chip.className = 'nxs-chip'; chip.hidden = true;
  chip.innerHTML = '<span></span><button type="button">Abrir estudio</button>';
  chip.querySelector('button').addEventListener('click', openStudio);
  api.host.appendChild(chip);
  const studioVisible = () => built && el.isConnected && el.getClientRects().length > 0;
  function updateChip() {
    const show = (isDirty() || testing) && !studioVisible();
    chip.hidden = !show;
    if (show) chip.querySelector('span').textContent = isDirty() ? 'Navegación sin guardar' : 'Probando tu navegación';
  }
  function openStudio() {
    api.navigate('/admin');
    let n = 0;
    const t = api.interval(() => {
      const b = document.querySelector(`[data-tab="mod:${api.id}"]`);
      if (b) { clearInterval(t); b.click(); } else if (++n > 30) clearInterval(t);
    }, 80);
  }
  api.log('Estudio de navegación listo · estilo publicado: ' + saved.style);
}
