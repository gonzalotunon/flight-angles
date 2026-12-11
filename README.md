# Astroview Visor

Visor web para estudiar ocho ángulos de vuelo en 3D desde el PC. Permite mostrar varios ángulos a la vez, cambiar entre cinco sistemas de referencia, consultar fórmulas y guardar escenas de estudio.

## Probar en PC

Abre `Probar visor.cmd`. El visor está en [127.0.0.1:4174](http://127.0.0.1:4174/) y se recarga al guardar cambios cuando está activo el servidor de desarrollo. [Vista de pruebas](http://127.0.0.1:4174/preview.html) permite alternar entre tamaños de móvil, tableta y PC.

Se necesita Node.js 20 o posterior. No hay paquetes que instalar. En cualquier sistema con Node.js puedes arrancar el servidor con `node tools/dev.mjs` y abrir el visor en el navegador.

## Código fuente

- [`src/index.html`](src/index.html) define la estructura del visor.
- [`src/styles/`](src/styles/) contiene los estilos.
- [`src/geometry/`](src/geometry/) contiene los cálculos, modelos y controles 3D.
- [`src/data/angles.json`](src/data/angles.json) contiene las definiciones de los ángulos. [`src/guide/`](src/guide/) las presenta junto con las fórmulas.

`node --test` ejecuta las pruebas. `node tools/build.mjs` genera una versión estática lista para servir desde `dist/`.

## Escenas

Las escenas se guardan en el navegador. Para pasar una escena del Laboratorio anterior, expórtala como JSON y usa **Escenas → Importar escena** en Astroview Visor.
