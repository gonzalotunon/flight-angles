# Astroview Visor

Proyecto activo: visor de ángulos de vuelo para navegador en PC.

- `src/geometry/`: modelos, matemáticas, escena 3D y controles. Conservar su orden de ensamblado y ámbito privado en `tools/build.mjs`.
- `src/data/angles.json`, `src/guide/` y `src/styles/guide.css`: explicaciones, fórmulas y selección de varios ángulos.
- `src/shell/`: interfaz y escenas guardadas. Conservar el formato JSON para importar escenas previas.
- `node --test` ejecuta las pruebas. `node tools/build.mjs` prepara el visor en `dist/`.
- `node tools/dev.mjs` inicia la vista previa en el puerto 4174. Reutiliza el servidor si ya está activo.
- Versionar el código fuente del visor. Las salidas generadas están excluidas por `.gitignore` y se distribuyen en las releases.
