/* NOVEDADES DEL PARTIDO (solo admin). Todo se elige tocando: equipo → qué pasó → jugador → minuto.
   Al publicar: (1) anota el evento y el marcador en el partido, (2) guarda el aviso que ven todos en la app
   y (3) manda la notificación push. Se puede escribir título/resumen propios por si hay que corregir algo. */
import { icon } from '../../components/icons.js';
import { closeLayer } from '../../core/layers.js';
import { openWindow, toast } from '../../components/modals/index.js';
import { getData, getStatus, saveRow } from '../../services/data/index.js';
import { playersOf, team } from '../../services/data/selectors.js';
import { sendPushToAll } from '../../services/push/index.js';
import { esc, uid } from '../../utils/dom.js';

/* Lo que puede pasar con un jugador (team) o con el partido (state). */
const KINDS = [
    { id: 'goal', label: '⚽ Gol', team: true },
    { id: 'pen_goal', label: '🎯 Gol de penal', team: true },
    { id: 'own_goal', label: '↩️ Autogol', team: true },
    { id: 'yellow', label: '🟨 Amarilla', team: true },
    { id: 'red', label: '🟥 Roja', team: true },
    { id: 'start', label: '▶️ Comenzó', state: 'live' },
    { id: 'half', label: '⏸️ Entretiempo', state: 'paused' },
    { id: 'second', label: '🔁 2.º tiempo', state: 'live' },
    { id: 'end', label: '🏁 Final', state: 'finished' },
];
const kindOf = (id) => KINDS.find((k) => k.id === id);
const STATE_MINUTE = { start: 1, half: 45, second: 46 };

const fresh = (id) => getData().matches.find((x) => x.id === id);
const nameOf = (d, m, side) => team(d, side === 'home' ? m.homeId : m.awayId)?.name ?? (side === 'home' ? 'Local' : 'Visitante');
const shortOf = (d, m, side) => team(d, side === 'home' ? m.homeId : m.awayId)?.short ?? nameOf(d, m, side);
const scoreShort = (d, m) => `${shortOf(d, m, 'home')} ${m.homeScore ?? 0}-${m.awayScore ?? 0} ${shortOf(d, m, 'away')}`;
const scoreLine = (d, m) => `${nameOf(d, m, 'home')} ${m.homeScore ?? 0}-${m.awayScore ?? 0} ${nameOf(d, m, 'away')}`;

/** Titulares y suplentes del equipo (si no hay alineación cargada, toda la plantilla). */
export function squadOf(d, m, side) {
    const lineup = (side === 'home' ? m.homeLineup : m.awayLineup) ?? [];
    const squad = playersOf(d, side === 'home' ? m.homeId : m.awayId).map((p) => ({ number: p.number ?? '', name: p.name }));
    const starters = lineup.map((p) => ({ number: p.number ?? '', name: p.name }));
    const inLineup = new Set(starters.map((p) => p.name));
    const subs = squad.filter((p) => !inLineup.has(p.name));
    return starters.length ? { starters, subs } : { starters: [], subs: squad };
}

/** Calcula, sin guardar nada, cómo queda el partido y qué aviso sale. Pura: se puede probar sola. */
export function plan(d, m, q) {
    const kind = kindOf(q.kind);
    const next = { ...m, events: [...m.events] };
    const player = (q.free.trim() || q.player).trim();
    let title, body;
    if (kind.team) {
        const own = q.kind === 'own_goal';
        if (kind.id === 'goal' || kind.id === 'pen_goal' || own) {
            const credit = own ? (q.side === 'home' ? 'away' : 'home') : q.side; // el autogol suma al rival
            const key = credit === 'home' ? 'homeScore' : 'awayScore';
            next[key] = (next[key] ?? 0) + 1;
            next[credit === 'home' ? 'awayScore' : 'homeScore'] ??= 0;
        }
        next.events.push({ id: uid('e'), minute: q.minute, type: q.kind, side: q.side, player });
        if (next.status === 'upcoming')
            next.status = 'live';
        if (next.status === 'live')
            next.minute = Math.max(next.minute ?? 0, q.minute);
        const lead = { goal: `¡Gol de ${player}!`, pen_goal: `¡Gol de penal de ${player}!`, own_goal: `Autogol de ${player}`, yellow: `Amarilla para ${player}`, red: `Roja para ${player}` }[q.kind];
        title = `${q.minute}' ${lead}`;
        body = `${nameOf(d, m, q.side)} · ${scoreShort(d, next)}`;
    }
    else {
        next.status = kind.state;
        if (STATE_MINUTE[kind.id])
            next.minute = STATE_MINUTE[kind.id];
        next.homeScore ??= 0;
        next.awayScore ??= 0;
        title = { start: '¡Comenzó el partido!', half: 'Entretiempo', second: 'Comenzó el segundo tiempo', end: 'Final del partido' }[kind.id];
        body = scoreLine(d, next);
    }
    if (q.editText) {
        title = q.title.trim() || title;
        body = q.body.trim() || body;
    }
    return { match: next, title: title.slice(0, 60), body: body.slice(0, 200) };
}

export const isReady = (q) => !!q.kind && (!kindOf(q.kind).team || (!!q.side && !!(q.free.trim() || q.player)));

export function openPushWindow(m0) {
    const id = m0.id;
    const q = { side: '', kind: '', player: '', free: '', minute: m0.status === 'live' ? Math.max(1, m0.minute || 1) : m0.status === 'paused' ? 46 : 1, record: true, editText: false, title: '', body: '' };
    let busy = false;
    const opts = (items, cur, attr) => `<div class="hed__opts">${items.map(([v, t]) => `<button type="button" data-pq-${attr}="${esc(v)}" class="${cur === v ? 'is-on' : ''}">${t}</button>`).join('')}</div>`;

    const render = () => {
        const d = getData(), m = fresh(id);
        if (!m) return '';
        const kind = q.kind ? kindOf(q.kind) : null;
        const sides = [['home', esc(nameOf(d, m, 'home'))], ['away', esc(nameOf(d, m, 'away'))]];
        let html = `<div class="stack"><p class="muted"><small>Tocá para elegir. No hace falta escribir nada.</small></p>
          <section class="hed__f"><span>1 · ¿Qué pasó?</span>${opts(KINDS.map((k) => [k.id, k.label]), q.kind, 'kind')}</section>`;
        if (kind?.team) {
            html += `<section class="hed__f"><span>2 · ¿De qué equipo es el jugador?</span>${opts(sides, q.side, 'side')}</section>`;
            if (q.side) {
                const { starters, subs } = squadOf(d, m, q.side);
                const list = (arr) => arr.map((p) => `<button type="button" data-pq-player="${esc(p.name)}" class="${q.player === p.name && !q.free ? 'is-on' : ''}">${p.number ? `<b>${esc(p.number)}</b> ` : ''}${esc(p.name)}</button>`).join('');
                html += `<section class="hed__f"><span>3 · Jugador</span>
                  ${starters.length ? `<small class="muted">Titulares</small><div class="hed__opts">${list(starters)}</div>` : ''}
                  ${subs.length ? `<small class="muted">${starters.length ? 'Suplentes' : 'Plantilla'}</small><div class="hed__opts">${list(subs)}</div>` : ''}
                  ${starters.length + subs.length ? '' : '<p class="muted">Este equipo no tiene jugadores cargados. Escribí el nombre abajo.</p>'}
                  <input class="input" data-pq="free" maxlength="40" value="${esc(q.free)}" placeholder="¿No está en la lista? Escribí el nombre"></section>`;
            }
        }
        if (kind) {
            html += `<section class="hed__f"><span>${kind.team ? '4' : '2'} · Minuto</span><div class="hed__opts">
              <button type="button" data-pq-min="-5">−5</button><button type="button" data-pq-min="-1">−1</button>
              <b style="min-width:3.2ch;text-align:center">${q.minute}'</b>
              <button type="button" data-pq-min="1">+1</button><button type="button" data-pq-min="5">+5</button></div></section>`;
            html += `<label class="hed__check"><span>Anotar también en el partido (marcador y eventos)</span><input type="checkbox" data-pq-record ${q.record ? 'checked' : ''}></label>`;
        }
        if (isReady(q)) {
            const p = plan(d, m, q);
            html += `<div class="card card--pad"><small class="muted">Así se va a ver</small><p><b data-pq-ptitle>${esc(p.title)}</b></p><p class="muted" data-pq-pbody>${esc(p.body)}</p>${q.record ? `<small class="muted">Marcador: ${esc(scoreLine(d, p.match))}</small>` : ''}</div>
              <button type="button" class="btn btn--sm" data-pq-text>${icon('pencil', 14)} ${q.editText ? 'Usar texto automático' : 'Escribir o corregir el texto'}</button>
              ${q.editText ? `<input class="input" data-pq="title" maxlength="60" value="${esc(q.title)}" placeholder="Título propio (opcional)"><textarea class="input" data-pq="body" rows="2" maxlength="200" placeholder="Resumen propio (opcional)">${esc(q.body)}</textarea>` : ''}`;
        }
        return `${html}<p class="muted" data-pq-err hidden></p>
          <button type="button" class="btn btn--primary btn--block" data-pq-send ${isReady(q) && !busy ? '' : 'disabled'}>${icon('send', 16)} Publicar a todos</button></div>`;
    };

    return openWindow({
        title: 'Novedad del partido',
        render,
        onInput: (t) => {
            if (t.dataset.pq) q[t.dataset.pq] = t.value;
            // Vista previa en vivo sin redibujar (así no se pierde el cursor mientras se escribe).
            if (q.editText && (t.dataset.pq === 'title' || t.dataset.pq === 'body')) {
                const box = t.closest('.fwin__body');
                const auto = plan(getData(), fresh(id), { ...q, editText: false });
                box.querySelector('[data-pq-ptitle]').textContent = (q.title.trim() || auto.title).slice(0, 60);
                box.querySelector('[data-pq-pbody]').textContent = (q.body.trim() || auto.body).slice(0, 200);
            }
            if (t.matches('[data-pq-record]')) q.record = t.checked;
        },
        onClick: async (t, repaint, self) => {
            const b = t.closest('button');
            if (!b) { if (t.matches('[data-pq-record]')) repaint(); return; }
            const set = (k, v) => { q[k] = v; repaint(); };
            if (b.dataset.pqKind !== undefined) { q.side = kindOf(b.dataset.pqKind).team ? q.side : ''; q.player = ''; q.free = ''; return set('kind', b.dataset.pqKind); }
            if (b.dataset.pqSide !== undefined) { q.player = ''; q.free = ''; return set('side', b.dataset.pqSide); }
            if (b.dataset.pqPlayer !== undefined) { q.free = ''; return set('player', b.dataset.pqPlayer); }
            if (b.dataset.pqMin !== undefined) return set('minute', Math.min(130, Math.max(0, q.minute + Number(b.dataset.pqMin))));
            if (b.matches('[data-pq-text]')) return set('editText', !q.editText);
            if (!b.matches('[data-pq-send]') || busy || !isReady(q)) return;
            const err = self.el.querySelector('[data-pq-err]');
            const fail = (msg) => { err.textContent = msg; err.hidden = false; };
            if (getStatus().mode !== 'cloud')
                return fail('Sin conexión con la base de datos: no se puede publicar.');
            busy = true;
            repaint();
            try {
                const p = plan(getData(), fresh(id), q);
                if (q.record)
                    await saveRow('matches', p.match);
                const notice = { id: uid('a'), kind: 'match', title: p.title, body: p.body, link: `/match/${id}`, createdAt: new Date().toISOString() };
                await saveRow('notifications', notice);
                try {
                    const r = await sendPushToAll({ title: p.title, body: p.body, path: notice.link });
                    toast(`Publicado. Push enviada a ${r.recipients ?? 0} usuarios`, 'success');
                }
                catch (x) {
                    toast(`Publicado en la app, pero la push falló: ${x.message}`, 'error', 6000);
                }
                closeLayer(self);
            }
            catch (x) {
                busy = false;
                repaint();
                self.el.querySelector('[data-pq-err]') && (self.el.querySelector('[data-pq-err]').textContent = x.message || 'No se pudo publicar.', self.el.querySelector('[data-pq-err]').hidden = false);
            }
        },
    });
}
