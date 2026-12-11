# Estudio de navegación (v2027.5.0)

Proyecto del Creador (`proyectos/estudio-navegacion/`) que reemplaza la barra inferior por una que elegís y ajustás vos, **para todos los usuarios**.

## Instalar (una sola vez)
1. Subí a GitHub los archivos nuevos/cambiados de esta versión (ver lista en `CAMBIOS-2027.5.0.md`).
2. Entrá a la app como admin → **Admin → Creador → Importar** y elegí `proyectos/estudio-navegacion/proyecto.json`.
3. Tocá **Guardar** (y activalo). Aparece la pestaña **Navegación** en el menú del panel (grupo *Personalizar*).

Requiere haber corrido la migración `004` de Supabase (guarda los proyectos en la nube) y tener rol admin.

## Usar
**Admin → Navegación**: elegí un estilo de la galería (Original, 8 estilos "Qine" y 11 "Magic Vibes"), ajustá y tocá **Guardar para todos**. Mientras no guardes, solo lo ves vos como prueba (aparece el cartel "Navegación sin guardar").

Se puede cambiar: forma/layout, tamaño y alto, separación, radios, colores (por separado en tema oscuro y claro), fondo y degradado, borde, sombra, blur, tipo de indicador, botón central (con la pestaña que quieras), textos visibles, íconos, animaciones (entrada, ícono, botón, pulsación, brillo) y volver al estilo original.

## Comportamiento
- Perfiles de rendimiento: **ECO** sin blur, sombras ni animaciones; **BALANCED** blur hasta 12 px; **ULTRA** hasta 48 px. Respeta "reducir movimiento".
- En pantallas ≥ 840 px sigue la barra lateral; se oculta en pantallas inmersivas.
- Los demás dispositivos reciben el cambio solos, sin reiniciar.
- Si algo sale mal: `?safe=1` en la URL desactiva los proyectos; o volvé a "Original".

## Editar el código
`proyectos/estudio-navegacion/index.js` (estilos y lógica) y `style.css`. Después de editar corré `node proyectos/build.mjs` para regenerar `proyecto.json`.
