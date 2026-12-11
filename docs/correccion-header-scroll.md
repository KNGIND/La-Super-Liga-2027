# Corrección del header con efecto al desplazarse

## Objetivo
Unificar el comportamiento visual del encabezado general con el encabezado de Match Detail, en todas las pantallas que usan el header global: Inicio, Partidos, Liga, Copa, Perfil y demás secciones.

## Cambios
- El header general permanece limpio y sin desenfoque mientras la pantalla está arriba.
- Al desplazarse verticalmente, aparece un fondo degradado detrás del header, con una transición suave.
- En Rendimiento Muy alto, el fondo activa un desenfoque sutil de 8 px únicamente mientras está desplazado.
- En Rendimiento Ligero, el fondo aparece opaco y sin blur.
- La identidad central adopta una cápsula discreta al desplazarse.
- El estado se sincroniza con el scroll de la ventana y del documento.
- Match Detail conserva su encabezado propio.

## Archivos modificados
- `src/core/app.js`: sincronización del estado de scroll y listeners pasivos.
- `src/styles/layout.css`: estructura base y transición del header.
- `src/styles/animations.css`: diferencias entre Rendimiento Ligero y Muy alto.

## Verificaciones
- `node --check` sobre todos los archivos JavaScript de `src/`: correcto.
- No se modificaron ni eliminaron archivos existentes.
- No se realizaron pruebas visuales en dispositivo real; falta validar en Android los estados superior/desplazado y ambos perfiles de rendimiento.

## Pendiente
El rediseño interno de Perfil y las mejoras profundas (incluido el chat) quedan para una etapa posterior.
