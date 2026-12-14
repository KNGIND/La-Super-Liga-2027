/* DETALLE DE PARTIDO — resumen del encuentro con encabezado propio.
   Estadísticas, Alineaciones y Predicción se abren en ventanas flotantes desde el menú ⋮. */
import { crest } from '../../components/cards/crest.js';
import { statusBadge } from '../../components/cards/match-card.js';
import { predictionCard, predictionOutcome, stepScore, submitPrediction } from '../../components/cards/prediction-card.js';
import { icon } from '../../components/icons.js';
import { emptyState } from '../../components/loaders/index.js';
import { openWindow } from '../../components/modals/index.js';
import { shareCurrent } from '../../core/app.js';
import { closeLayer, openLayer } from '../../core/layers.js';
import { getData } from '../../services/data/index.js';
import { isAdmin } from '../../services/supabase/auth.js';
import { openPushWindow } from './push-window.js';
import { getPredictions, isOpen } from '../../services/data/predictions.js';
import { channel, competitionById, team } from '../../services/data/selectors.js';
import { esc } from '../../utils/dom.js';
import { dateTime } from '../../utils/format.js';
import { formationRows } from '../../utils/lineup.js';
function eventIcon(t) {
    if (t === 'yellow')
        return '<i class="ev__ico ev__ico--yellow"></i>';
    if (t === 'red')
        return '<i class="ev__ico ev__ico--red"></i>';
    return `<i class="ev__ico ev__ico--goal">${icon('ball', 14)}</i>`;
}
const evLabel = { goal: '', pen_goal: ' (p)', own_goal: ' (en contra)', yellow: '', red: '' };
function summary(m) {
    const evs = m.events.slice().sort((a, b) => a.minute - b.minute);
    if (!evs.length)
        return emptyState(m.status === 'upcoming' ? 'El partido todavía no empezó' : 'Sin eventos registrados', '', 'clock');
    return `<div class="card card--pad timeline">${evs.map((e) => `
    <div class="ev ev--${e.side}"><div class="ev__txt">${eventIcon(e.type)}<span>${esc(e.player)}${evLabel[e.type] ?? ''}</span></div><span class="ev__min">${e.minute}'</span></div>`).join('')}</div>`;
}
function pitch(d, m, side) {
    const t = team(d, side === 'home' ? m.homeId : m.awayId);
    const lineup = side === 'home' ? m.homeLineup : m.awayLineup;
    const formation = side === 'home' ? m.homeFormation : m.awayFormation;
    if (!lineup.length)
        return '';
    const rows = formationRows(formation, lineup);
    const style = `--c1:${esc(t?.color)};--c2:${esc(t?.color2)};--ink:#fff`;
    return `<section class="section"><div class="section__head"><h3 class="row">${crest(t, 28)} ${esc(t?.name)}</h3><span class="chip">${esc(formation || 'Sin formación')}</span></div>
    ${rows ? `<div class="pitch" style="${style}">${rows.map((r) => `<div class="pitch__line">${r.map((p) => `<div class="pp"><i>${p.number}</i><span>${esc(p.name)}</span></div>`).join('')}</div>`).join('')}</div>` : ''}
    <ul class="card card--pad lineup-list mt-3">${lineup.map((p) => `<li><b>${p.number}</b><span>${esc(p.name)}</span></li>`).join('')}</ul></section>`;
}
function stats(m) {
    const count = (side, f) => m.events.filter((e) => e.side === side && f(e.type)).length;
    const rows = [
        ['Goles', m.homeScore ?? 0, m.awayScore ?? 0],
        ['Tarjetas amarillas', count('home', (t) => t === 'yellow'), count('away', (t) => t === 'yellow')],
        ['Tarjetas rojas', count('home', (t) => t === 'red'), count('away', (t) => t === 'red')],
    ];
    return `<div class="card card--pad">${rows.map(([l, a, b]) => {
        const tot = a + b;
        const flex = (v) => (tot ? v / tot || 0.0001 : 1);
        return `<div class="stat"><b>${a}</b><div class="stat__mid"><span>${l}</span><div class="stat__bar ${tot ? '' : 'is-empty'}"><i style="flex:${flex(a)}"></i><i style="flex:${flex(b)}"></i></div></div><b>${b}</b></div>`;
    }).join('')}</div><p class="faint mt-3"><small>Estadísticas calculadas a partir de los eventos cargados del partido.</small></p>`;
}
function info(d, m) {
    const ch = channel(d, m.channelId);
    const comp = competitionById(d, m.competitionId);
    const row = (ic, label, val) => `<div class="info-row">${icon(ic, 20)}<div><small>${label}</small><b>${val}</b></div></div>`;

    // URL inteligente: abre Dream League Soccer si está instalado, o lleva a Play Store si no lo está
    const dlsIntentUrl = 'intent://#Intent;package=com.firsttouchgames.dls7;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.firsttouchgames.dls7;end';

    return `<div class="card card--pad info-list">
    ${row('trophy', 'Competición', esc([comp?.name, m.round].filter(Boolean).join(' · ')))}
    ${row('clock', 'Fecha y hora', esc(dateTime(m.kickoff)))}
    ${m.stadium ? row('map-pin', 'Estadio', esc(m.stadium)) : ''}
    ${ch ? `<div class="info-row">${icon('tv', 20)}<div><small>Transmisión</small><b>${esc(ch.name)}</b></div>${ch.logo ? `<img src="${esc(ch.logo)}" alt="" style="margin-left:auto">` : ''}</div>` : ''}
    ${m.room ? row('lock', 'Código de sala', `<span class="code">${esc(m.room)}</span>`) : ''}
    ${m.firstLeg ? row('history', 'Resultado de la ida', esc(m.firstLeg)) : ''}
    ${m.notes ? row('info', 'Notas', esc(m.notes)) : ''}
  </div>
  <a href="${dlsIntentUrl}" class="btn-play-game mt-3" target="_blank" rel="noopener">
    ${icon('zap', 20)}
    <span>Ir al juego (Dream League Soccer)</span>
  </a>`;
}

const findMatch = (id) => getData().matches.find((x) => x.id === id);
const shortName = (t) => (t?.short || '').slice(0, 3).toUpperCase();

const WINDOWS = {
    push: (id) => { const m = findMatch(id); if (m) openPushWindow(m); },
    stats: (id) => openWindow({ title: 'Estadísticas', render: () => { const m = findMatch(id); return m ? stats(m) : ''; } }),
    lineups: (id) => openWindow({
        title: 'Alineaciones',
        render: () => {
            const d = getData(), m = findMatch(id);
            return (m && pitch(d, m, 'home') + pitch(d, m, 'away')) || emptyState('Alineaciones sin cargar', 'Todavía no se publicaron los titulares.', 'clipboard');
        },
    }),
    prediction: (id) => {
        const draft = {};
        return openWindow({
            title: 'Predicción',
            events: ['data', 'predictions', 'session'],
            render: () => {
                const d = getData(), m = findMatch(id);
                if (!m)
                    return '';
                if (isOpen(m))
                    return predictionCard(d, m, draft);
                const mine = getPredictions()[id];
                return mine ? `<div class="card pred">${predictionOutcome(d, m, mine)}</div>` : emptyState('Pronóstico cerrado', 'Se puede pronosticar hasta que empieza el partido.', 'target');
            },
            onClick: (t, repaint) => {
                const st = t.closest('[data-step]');
                if (st) {
                    stepScore(draft, st.dataset.step);
                    return repaint();
                }
                const sv = t.closest('[data-save]');
                if (sv)
                    void submitPrediction(draft, sv.dataset.save);
            },
        });
    },
};

const MENU = [
    ['stats', 'bar-chart', 'Estadísticas'],
    ['chat', 'send', 'Chat', true],
    ['prediction', 'target', 'Predicción'],
    ['noshow', 'shield-alert', 'Avisar que el rival no se presentó', true],
    ['lineups', 'users', 'Alineaciones'],
    ['push', 'bell', 'Agregar notificación push', false, true],
    ['share', 'share', 'Compartir'],
];

function openMenu(matchId) {
    const adminOnly = !isAdmin();
    const items = MENU.filter(([id, , , , admin]) => !(admin && adminOnly && id === 'push'));
    const el = document.createElement('div');
    el.className = 'layer md-menu';
    el.innerHTML = `
    <div class="layer__backdrop" data-close></div>
    <div class="md-menu__panel glass" role="menu" aria-label="Opciones del partido">${items.map(([id, ic, label, soon]) => `
      <button class="md-menu__item" role="menuitem" data-opt="${id}" ${soon ? 'disabled' : ''}>${icon(ic, 20)}<span>${label}</span>${soon ? '<small>Próximamente</small>' : ''}</button>`).join('')}
    </div>`;
    // La ventana se abre recién cuando el menú terminó de salir del historial (si no, "atrás" se desordena).
    let next = null;
    const layer = openLayer(el, { onClose: () => next?.() });
    el.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]'))
            return closeLayer(layer);
        const b = e.target.closest('[data-opt]');
        if (!b || b.disabled)
            return;
        const opt = b.dataset.opt;
        if (opt === 'share')
            void shareCurrent();
        else
            next = () => WINDOWS[opt]?.(matchId);
        closeLayer(layer);
    });
}

function topBar(h, a, scrolled) {
    const label = shortName(h) && shortName(a) ? `${esc(shortName(h))} <i>VS</i> ${esc(shortName(a))}` : 'Partido';
    return `<header class="md-bar ${scrolled ? 'is-scrolled' : ''}">
        <button class="md-fab glass" data-act="back" aria-label="Volver">${icon('arrow-left', 24)}</button>
        <div class="md-capsule glass" aria-hidden="${!scrolled}">${label}</div>
        ${h || a ? `<button class="md-fab glass" data-md-menu aria-label="Opciones del partido" aria-haspopup="menu">${icon('more-vertical', 24)}</button>` : '<span></span>'}
      </header>`;
}

const detail = (ctx) => {
    let scrolled = false, observer = null;
    const watch = (el) => {
        observer?.disconnect();
        const mark = el.querySelector('.md-sentinel');
        if (!mark)
            return;
        observer = new IntersectionObserver(([entry]) => {
            scrolled = !entry.isIntersecting && entry.boundingClientRect.top < innerHeight / 2;
            el.querySelector('.md-bar')?.classList.toggle('is-scrolled', scrolled);
            el.querySelector('.md-capsule')?.setAttribute('aria-hidden', String(!scrolled));
        });
        observer.observe(mark);
    };
    ctx.listen(() => observer?.disconnect());

    ctx.view(() => {
        const d = getData();
        const m = findMatch(ctx.params.id);
        if (!m)
            return topBar(null, null, false) + emptyState('No encontramos el partido', 'Puede que se haya eliminado.', 'calendar', '<a class="btn btn--primary" href="#/matches">Ver partidos</a>');
        const h = team(d, m.homeId), a = team(d, m.awayId);
        const comp = competitionById(d, m.competitionId);

        // Fecha corta estilo "sáb, 28 nov"
        const kickoffDate = new Date(m.kickoff).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '');

        const score = m.homeScore == null
            ? `<div class="md-center">
                 <span class="md-date">${esc(kickoffDate)}</span>
                 <div class="md-score md-score--time">${esc(new Date(m.kickoff).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }))}</div>
                 <div class="md-status">${statusBadge(m)}</div>
               </div>`
            : `<div class="md-center">
                 <div class="md-score"><b>${m.homeScore}</b><span>-</span><b>${m.awayScore}</b></div>
                 ${m.pens ? `<div class="md-pens">Penales ${esc(m.pens)}</div>` : `<div class="md-status">${statusBadge(m)}</div>`}
               </div>`;

        // Antes de empezar no hay nada que contar: van directo los detalles.
        const events = m.status === 'upcoming' && !m.events.length
            ? '' : `<h3 class="section__title mb-2">Lo que pasó</h3>${summary(m)}`;
        const heroColors = `--hero-c1: ${esc(h?.color || '#10b981')}; --hero-c2: ${esc(a?.color || '#3b82f6')};`;

        return `
      ${topBar(h, a, scrolled)}
      <section class="md-hero" style="${heroColors}">
        <div class="md-hero__meta">
          <span class="chip">${esc(comp?.name)}</span>
          ${m.round ? `<span class="chip">${esc(m.round)}</span>` : ''}
        </div>
        <div class="md-sentinel" aria-hidden="true"></div>
        <div class="md-hero__row">
          <a class="md-team" href="#/team/${esc(m.homeId)}">${crest(h, 68)}<b>${esc(h?.name)}</b></a>
          ${score}
          <a class="md-team" href="#/team/${esc(m.awayId)}">${crest(a, 68)}<b>${esc(a?.name)}</b></a>
        </div>
      </section>
      <div class="md-body">${events}<h3 class="section__title mt-4 mb-2">Detalles del encuentro</h3>${info(d, m)}</div>`;
    }, { after: watch });

    ctx.on('click', '[data-md-menu]', () => openMenu(ctx.params.id));
};
export default detail;
