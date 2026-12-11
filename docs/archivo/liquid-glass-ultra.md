# Liquid Glass del perfil ULTRA — registro de lo que tenía (removido en v2027.5.1)

Este efecto vivía en `src/styles/liquid-glass.css` y solo actuaba con `<html data-perf="ultra">`. Se quitó del código. Acá queda todo lo que hacía, por si querés recuperarlo o copiar algo (el CSS completo original está al final).

## 1. Variables (valores)
| Variable | Oscuro | Claro | Qué hace |
|---|---|---|---|
| `--lg-blur` | 18px | 18px | Desenfoque del vidrio |
| `--lg-fill` | blanco 8.5 % | blanco 58 % | Relleno translúcido |
| `--lg-fill-strong` | blanco 14 % | blanco 78 % | Relleno de estados activos/hover |
| `--lg-stroke` | blanco 20 % | blanco 90 % | Borde fino |
| `--lg-spec` | blanco 50 % | blanco 100 % | Brillo (reflejo) del borde superior |
| `--lg-shine` | degradado radial blanco 24 % arriba-izquierda | 85 % | Reflejo suave en la esquina |
| `--lg-shadow` | 0 10px 28px negro 34 % + 0 1px 3px | sombra azulada 16 % | Sombra |
| `--lg-edge` | luz interior arriba 1.5px, abajo/costados 1px | idem más fuerte | Bordes de luz internos |
| `--lg-filter` | `blur(18px) saturate(190%) brightness(1.06)` | igual | Filtro de fondo |
| `--dock-h` / `--appbar-h` | 82px / 62px | igual | Alturas más grandes que en otros perfiles |

## 2. Fondo detrás del vidrio (`body::before`)
Tres manchas de color fijas, sin animar:
- Azul `rgba(79,124,255,.38)` arriba-izquierda (12 % / 6 %), 60×38 %.
- Violeta `rgba(168,85,247,.22)` a la derecha (96 % / 24 %), 52×36 %.
- Cian `rgba(34,211,238,.2)` abajo (30 % / 102 %), 70×40 %.
En tema claro: azul .28, violeta .16, cian .2.

## 3. Material de vidrio (se aplicaba a)
Botones de ícono (`.icon-btn`), avatar del encabezado, botones secundarios (`.btn` no primario/peligro/ghost), segmentos/chips (`.seg__btn`), botón volver de admin, `.chip`, barra inferior (`.dock__inner`), avisos (`.toast`), barra lateral (`.rail`), tarjetas (`.card`, `.adm-mod`), avatar de bienvenida.
Receta: fondo = reflejo + relleno; borde 1px `--lg-stroke`; sombra = bordes de luz + sombra; `backdrop-filter: --lg-filter`.
- **Tarjetas y módulos**: vidrio más suave: solo relleno, `blur(12px) saturate(160%)`, sombra 0 6px 18px (negra 16 % oscuro / azul 8 % claro).
- Bordes de filas de partido (`.mgroup__head`, `.mc--row`, `.mc__st`) con `--lg-stroke`; hover/active con `--lg-fill-strong`.

## 4. Botón principal y estados activos
`.btn--primary`, segmentos activos (`.is-on`), día activo (`.day.is-on`): reflejo + color de acento, borde blanco 35 %, sombra de color `0 8px 22px -6px acento`, texto blanco. `.adm-mod.is-on`: reflejo + acento suave con borde de acento.

## 5. Encabezado (cada elemento por separado)
- **Fondo del encabezado**: degradado de `--bg` (35 %) a transparente, sin borde ni blur; `padding-top` = zona segura + 4px.
- **Botones de ícono (buscador, notificaciones, menú)**: círculos de vidrio de 44×44px (38px en pantallas ≤430px). Separación entre botones de la derecha 8px (5px en ≤430px).
- **Botón de perfil (avatar)**: 44×44px (38px ≤430px), `margin-left: 2px`, texto blanco, fondo reflejo + color de acento (no vidrio transparente).
- **Flecha de volver**: círculo de vidrio de 52×52px (48px ≤430px), `margin-left:4px`, ícono 26×26px.
- **Marca/logo** (`.brand__mark`): se ocultaba en pantallas ≤430px para dar lugar al nombre.
- Márgenes laterales del encabezado en ≤430px: 10px.

## 6. Barra inferior (píldora flotante)
- Contenedor `.dock` transparente, sin borde/blur, `padding: 0 16px (zona segura + 12px)`, no captura toques.
- `.dock__inner`: píldora de vidrio, alto 64px, ancho máximo 440px, padding 5px, radio 34px, separación 2px.
- Ítems: radio 28px, separación 2px; transiciones de fondo (`--dur`), color (`--dur-fast`) y transform con resorte (`--ease-spring`).
- Ítem activo: relleno `--lg-fill-strong`, luz interior arriba, borde interior `--lg-stroke`, sombra 0 4px 14px negra 18 %, color de acento. La línea indicadora `::before` se ocultaba.
- Al tocar: `scale(.92)`.

## 7. Paneles
Menú lateral (`.drawer__panel`) y modales (`.modal__panel`): reflejo + `--glass`, borde `--lg-stroke`, sombra de luz + `--shadow-float`. Avisos `.toast`: texto `--text`.

## 8. Animaciones / feedback
Al tocar `.icon-btn`, `.btn`, `.seg__btn`: `scale(.94)` en 120 ms. No había animaciones continuas (el fondo era estático).

## 9. Costo
El blur es lo más pesado; era la razón por la que solo existía en ULTRA. Los efectos propios de ULTRA que NO eran del liquid glass (blur 24px de `animations.css`, Rive, brillo de partidos en vivo) se mantienen.

---
## CSS original completo
```css
/* LIQUID GLASS (perfil ULTRA) — vidrio líquido estilo iOS: superficies translúcidas con desenfoque,
   brillo en el borde superior, reflejo suave y botones circulares grandes.
   TODO está acotado a html[data-perf='ultra'], así que en ECO y BALANCED este archivo no hace nada.

   Cómo ajustarlo:
   · Más/menos transparencia  → --lg-fill
   · Más/menos desenfoque     → --lg-blur
   · Brillo del borde         → --lg-spec
   · Costo: el desenfoque es lo más caro. Si va lento en un celular, bajá --lg-blur o usá BALANCED. */

html[data-perf='ultra'] {
  --lg-blur: 18px;
  --lg-fill: rgba(255, 255, 255, 0.085);
  --lg-fill-strong: rgba(255, 255, 255, 0.14);
  --lg-stroke: rgba(255, 255, 255, 0.2);
  --lg-spec: rgba(255, 255, 255, 0.5);
  --lg-shine: radial-gradient(120% 110% at 14% 0%, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0) 52%);
  --lg-shadow: 0 10px 28px rgba(0, 0, 0, 0.34), 0 1px 3px rgba(0, 0, 0, 0.25);
  --lg-edge: inset 0 1.5px 0 var(--lg-spec), inset 0 -1px 0 rgba(255, 255, 255, 0.07), inset 1px 0 0 rgba(255, 255, 255, 0.1), inset -1px 0 0 rgba(255, 255, 255, 0.05);
  --lg-filter: blur(var(--lg-blur)) saturate(190%) brightness(1.06);
  --dock-h: 82px;
  --appbar-h: 62px;
}
html[data-perf='ultra'][data-theme='light'] {
  --lg-fill: rgba(255, 255, 255, 0.58);
  --lg-fill-strong: rgba(255, 255, 255, 0.78);
  --lg-stroke: rgba(255, 255, 255, 0.9);
  --lg-spec: rgba(255, 255, 255, 1);
  --lg-shine: radial-gradient(120% 110% at 14% 0%, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0) 55%);
  --lg-shadow: 0 10px 26px rgba(40, 56, 110, 0.16), 0 1px 3px rgba(40, 56, 110, 0.12);
  --lg-edge: inset 0 1.5px 0 var(--lg-spec), inset 0 -1px 0 rgba(255, 255, 255, 0.5), inset 1px 0 0 rgba(255, 255, 255, 0.6), inset -1px 0 0 rgba(255, 255, 255, 0.4);
}

/* Fondo de color detrás del vidrio (estático: no cuesta batería). Sin esto el vidrio no tiene qué "refractar". */
html[data-perf='ultra'] body::before {
  content: ''; position: fixed; inset: 0; z-index: -1; pointer-events: none;
  background:
    radial-gradient(60% 38% at 12% 6%, rgba(79, 124, 255, 0.38), transparent 70%),
    radial-gradient(52% 36% at 96% 24%, rgba(168, 85, 247, 0.22), transparent 70%),
    radial-gradient(70% 40% at 30% 102%, rgba(34, 211, 238, 0.2), transparent 70%);
}
html[data-perf='ultra'][data-theme='light'] body::before {
  background:
    radial-gradient(60% 38% at 12% 6%, rgba(79, 124, 255, 0.28), transparent 70%),
    radial-gradient(52% 36% at 96% 24%, rgba(168, 85, 247, 0.16), transparent 70%),
    radial-gradient(70% 40% at 30% 102%, rgba(34, 211, 238, 0.2), transparent 70%);
}

@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  /* ---------- material de vidrio ---------- */
  html[data-perf='ultra'] .icon-btn,
  html[data-perf='ultra'] .appbar .avatar,
  html[data-perf='ultra'] .btn:not(.btn--primary):not(.btn--danger):not(.btn--ghost),
  html[data-perf='ultra'] .seg--chips .seg__btn,
  html[data-perf='ultra'] .seg--full .seg__btn,
  html[data-perf='ultra'] .adm-back,
  html[data-perf='ultra'] .chip:not(.chip--accent),
  html[data-perf='ultra'] .dock__inner,
  html[data-perf='ultra'] .toast,
  html[data-perf='ultra'] .rail,
  html[data-perf='ultra'] .card:not(.adm-row),
  html[data-perf='ultra'] .adm-mod,
  html[data-perf='ultra'] .welcome__avatar i {
    background: var(--lg-shine), var(--lg-fill);
    border: 1px solid var(--lg-stroke);
    box-shadow: var(--lg-edge), var(--lg-shadow);
    -webkit-backdrop-filter: var(--lg-filter);
    backdrop-filter: var(--lg-filter);
  }
  /* Tarjetas y listas: vidrio más suave y de menor desenfoque (hay muchas en pantalla) */
  html[data-perf='ultra'] .card:not(.adm-row),
  html[data-perf='ultra'] .adm-mod {
    background: var(--lg-fill);
    box-shadow: var(--lg-edge), 0 6px 18px rgba(0, 0, 0, 0.16);
    -webkit-backdrop-filter: blur(12px) saturate(160%);
    backdrop-filter: blur(12px) saturate(160%);
  }
  html[data-perf='ultra'][data-theme='light'] .card:not(.adm-row), html[data-perf='ultra'][data-theme='light'] .adm-mod { box-shadow: var(--lg-edge), 0 6px 18px rgba(40, 56, 110, 0.08); }
  html[data-perf='ultra'] .mgroup__head, html[data-perf='ultra'] .mc--row, html[data-perf='ultra'] .mc__st { border-color: var(--lg-stroke); }
  html[data-perf='ultra'] .mc--row:hover, html[data-perf='ultra'] .mc--row:active { background: var(--lg-fill-strong); }

  /* Botón principal: vidrio teñido de azul con brillo */
  html[data-perf='ultra'] .btn--primary,
  html[data-perf='ultra'] .seg--chips .seg__btn.is-on,
  html[data-perf='ultra'] .seg--full .seg__btn.is-on,
  html[data-perf='ultra'] .day.is-on {
    background: var(--lg-shine), var(--accent);
    border: 1px solid rgba(255, 255, 255, 0.35);
    box-shadow: var(--lg-edge), 0 8px 22px -6px var(--accent);
    color: #fff;
  }
  html[data-perf='ultra'] .adm-mod.is-on { background: var(--lg-shine), var(--accent-soft); border-color: var(--accent); }

  /* ---------- encabezado: transparente, solo los botones son de vidrio ---------- */
  html[data-perf='ultra'] .appbar {
    background: linear-gradient(to bottom, var(--bg) 35%, transparent);
    border-bottom: 0;
    -webkit-backdrop-filter: none; backdrop-filter: none;
    padding-top: calc(var(--safe-t) + 4px);
  }
  html[data-perf='ultra'] .appbar .icon-btn,
  html[data-perf='ultra'] .appbar .avatar { width: 44px; height: 44px; }
  html[data-perf='ultra'] .appbar .avatar { margin-left: 2px; color: #fff; background: var(--lg-shine), var(--accent); }
  html[data-perf='ultra'] .appbar__side--end { gap: 8px; }
  /* Flecha de volver: grande y separada, en su círculo de vidrio */
  html[data-perf='ultra'] .appbar [data-act='back'] { width: 52px; height: 52px; margin-left: 4px; }
  html[data-perf='ultra'] .appbar [data-act='back'] svg { width: 26px; height: 26px; }

  /* ---------- barra inferior: píldora flotante de vidrio ---------- */
  html[data-perf='ultra'] .dock { left: 0; right: 0; bottom: 0; padding: 0 16px calc(var(--safe-b) + 12px); background: none; border: 0; -webkit-backdrop-filter: none; backdrop-filter: none; pointer-events: none; }
  html[data-perf='ultra'] .dock__inner { pointer-events: auto; height: 64px; max-width: 440px; padding: 5px; border-radius: 34px; gap: 2px; }
  html[data-perf='ultra'] .dock__item { border-radius: 28px; gap: 2px; transition: background var(--dur) var(--ease), color var(--dur-fast), transform var(--dur) var(--ease-spring, var(--ease)); }
  html[data-perf='ultra'] .dock__item::before { display: none; }
  html[data-perf='ultra'] .dock__item.is-active { background: var(--lg-fill-strong); box-shadow: inset 0 1px 0 var(--lg-spec), inset 0 0 0 1px var(--lg-stroke), 0 4px 14px rgba(0, 0, 0, 0.18); color: var(--accent); }
  html[data-perf='ultra'] .dock__item:active { transform: scale(0.92); }

  /* ---------- paneles ---------- */
  html[data-perf='ultra'] .drawer__panel, html[data-perf='ultra'] .modal__panel { background: var(--lg-shine), var(--glass); border: 1px solid var(--lg-stroke); box-shadow: var(--lg-edge), var(--shadow-float); }
  html[data-perf='ultra'] .toast { color: var(--text); }

  /* ---------- feedback al tocar: resorte ---------- */
  html[data-perf='ultra'] .icon-btn:active,
  html[data-perf='ultra'] .btn:active,
  html[data-perf='ultra'] .seg__btn:active { transform: scale(0.94); transition: transform 120ms var(--ease); }
}

/* Celulares angostos: botones del encabezado un poco más chicos para que entre el nombre de la liga */
@media (max-width: 430px) {
  html[data-perf='ultra'] .appbar { padding-left: 10px; padding-right: 10px; }
  html[data-perf='ultra'] .appbar .icon-btn, html[data-perf='ultra'] .appbar .avatar { width: 38px; height: 38px; }
  html[data-perf='ultra'] .appbar__side--end { gap: 5px; }
  html[data-perf='ultra'] .appbar .brand__mark { display: none; }
  html[data-perf='ultra'] .appbar [data-act='back'] { width: 48px; height: 48px; }
}
```
