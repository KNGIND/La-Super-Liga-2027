/* TARJETA DE PRONÓSTICO: la usan la sección Pronósticos y la ventana flotante del partido. */
import { getPredictions, savePrediction } from '../../services/data/predictions.js';
import { team } from '../../services/data/selectors.js';
import { logActivity } from '../../services/user.js';
import { esc } from '../../utils/dom.js';
import { dayShort, timeOf } from '../../utils/format.js';
import { icon } from '../icons.js';
import { toast } from '../modals/index.js';
import { crest } from './crest.js';

/** Marcador que se está editando: borrador, lo ya guardado o 0-0. */
export function currentScore(draft, id) {
    const mine = getPredictions()[id];
    return draft[id] ?? (mine ? [mine.home, mine.away] : [0, 0]);
}

export function predictionCard(d, m, draft) {
    const cur = currentScore(draft, m.id);
    const saved = getPredictions()[m.id];
    const dirty = !saved || saved.home !== cur[0] || saved.away !== cur[1];
    const h = team(d, m.homeId), a = team(d, m.awayId);
    const step = (side, name) => `<div class="stepper"><button data-step="${m.id}|${side}|-1" aria-label="Menos goles ${esc(name)}">${icon('minus', 16)}</button><o>${cur[side]}</o><button data-step="${m.id}|${side}|1" aria-label="Más goles ${esc(name)}">${icon('plus', 16)}</button></div>`;
    return `<div class="card pred"><div class="row row--between"><small>${esc(dayShort(m.kickoff))} · ${esc(timeOf(m.kickoff))} hs</small>${saved ? `<span class="chip ${saved.synced ? 'chip--success' : 'chip--warn'}">${saved.synced ? 'Guardado' : 'Pendiente de enviar'}</span>` : ''}</div>
        <div class="pred__row"><div class="pred__team">${crest(h, 32)}<span>${esc(h?.name)}</span></div><div class="row" style="gap:6px">${step(0, h?.name ?? '')}<b>-</b>${step(1, a?.name ?? '')}</div><div class="pred__team">${crest(a, 32)}<span>${esc(a?.name)}</span></div></div>
        <div class="pred__foot"><span>${saved ? `Tu pronóstico: ${saved.home}-${saved.away}` : 'Sin pronóstico'}</span><button class="btn btn--sm ${dirty ? 'btn--primary' : ''}" data-save="${m.id}" ${dirty ? '' : 'disabled'}>Guardar</button></div></div>`;
}

/** Pronóstico ya cerrado: lo que elegiste, el resultado y los puntos. */
export function predictionOutcome(d, m, p) {
    const h = team(d, m.homeId), a = team(d, m.awayId);
    const real = m.homeScore == null ? 'Pendiente' : `${m.homeScore}-${m.awayScore}`;
    const pts = p.points == null ? (m.status === 'finished' ? 'Calculando…' : 'En juego') : `+${p.points} pts`;
    return `<div class="row row--between"><b>${esc(h?.short)} vs ${esc(a?.short)}</b><span class="chip ${p.points ? 'chip--success' : ''}">${pts}</span></div><div class="pred__foot mt-2"><span>Tu pronóstico: <b>${p.home}-${p.away}</b></span><span>Resultado: <b>${real}</b></span></div>`;
}

export function stepScore(draft, value) {
    const [id, side, delta] = value.split('|');
    const cur = currentScore(draft, id);
    const next = [cur[0], cur[1]];
    next[Number(side)] = Math.max(0, Math.min(30, next[Number(side)] + Number(delta)));
    draft[id] = next;
}

export async function submitPrediction(draft, id) {
    const v = currentScore(draft, id);
    try {
        const r = await savePrediction(id, v[0], v[1]);
        delete draft[id];
        logActivity(`Pronóstico guardado: ${v[0]}-${v[1]}`);
        toast(r === 'saved' ? 'Pronóstico guardado' : 'Guardado. Se enviará cuando haya conexión.', r === 'saved' ? 'success' : 'info');
    }
    catch (e) {
        toast(e.message, 'error');
    }
}
