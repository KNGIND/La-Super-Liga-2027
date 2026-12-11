# Cambios de la etapa 3

Esta entrega parte del ZIP `LSL_etapa2_completo.zip`. No se reemplazó la base por otra versión.

## Cambios aplicados

- **Navegación:** se retiró el gesto horizontal global para cambiar de sección. La navegación entre secciones queda en la barra principal y el menú. Los carruseles y controles horizontales internos siguen conservando su desplazamiento.
- **Rendimiento:** se reemplazaron ECO / BALANCED / ULTRA por **Ligero** y **Muy alto**, además de **Automático**.
  - Ligero: fondos sólidos, sin blur, sombras reducidas y animaciones de entrada simplificadas.
  - Muy alto: Liquid Glass sutil, blur contenido y transiciones completas.
  - Automático: elige Ligero ante hardware modesto o información desconocida; Muy alto requiere al menos 6 GB estimados y 8 núcleos.
  - Las preferencias antiguas se migran de forma conservadora: ULTRA → Muy alto; ECO y BALANCED → Ligero.
  - `prefers-reduced-motion` se respeta independientemente del perfil.
- **Perfil:** se actualizó la tarjeta de identidad y el selector de rendimiento. Se conservaron las funciones existentes de cuenta, avatar, nombre, favoritos, notificaciones, actividad y restauración local.
- **Header:** se eliminó el blur permanente y se dejó que el perfil de rendimiento controle sus efectos. Muy alto usa transparencia y blur moderado; Ligero usa fondo sólido.
- **Barra gris lateral:** se ocultó la representación visual de las barras de desplazamiento sin desactivar el scroll.
- **Detalle de partido:** se conservó el diseño de la etapa 2: header propio, menú de tres puntos, resumen del partido y ventanas flotantes de estadísticas, alineaciones y predicción. Chat y aviso de no presentación permanecen como “Próximamente”.

## Auditoría de archivos

- No se encontraron archivos con contenido idéntico byte por byte entre los archivos de código, documentación y configuración comparados.
- El análisis estático de imports encontró algunos archivos sin import directo, pero con función de entrada, documentación, precarga del service worker o carga como proyecto del Creador. No se eliminaron ni movieron.
- `src/animations/transitions/index.js` no aparece importado directamente por el código actual, aunque figura en la precarga del service worker; queda como candidato para revisar manualmente antes de cualquier limpieza.
- No se borró, movió ni renombró ningún archivo.

## Validación realizada

- `node --check` sobre los 80 archivos JavaScript: correcto.
- Sintaxis del script inline de `index.html`: correcta.
- Revisión básica de apertura/cierre de bloques CSS: sin diferencias.
- Búsqueda de referencias activas a `installSwipe`, `swipeNavigation`, `.peek` y los perfiles CSS antiguos: sin referencias activas.
- **Pendiente:** prueba visual y funcional en navegador/dispositivo real, incluyendo Android, ventanas flotantes, perfiles de rendimiento y navegación. Esta entrega no afirma haber sido probada en el teléfono.
