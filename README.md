# Astroview Visor

Visor 3D para estudiar los ocho ángulos de vuelo y sus cinco sistemas de referencia. Puedes mostrar varios ángulos a la vez, activar ejes y planos y consultar las fórmulas de cada ángulo.

## Descargar y abrir

1. Abre la [última versión](https://github.com/gonzalotunon/astroview-visor/releases/latest) y descarga el archivo que termina en `-PC.zip` en **Assets**.
2. Extrae el ZIP completo.
3. En la carpeta `Astroview-Visor`, haz doble clic en `index.html`.

El visor funciona en el navegador sin instalación, sin Node.js y sin conexión. Mantén juntos los archivos extraídos.

## Escenas

Las escenas se guardan en el navegador. Para llevarlas a otro equipo, usa **Escenas → Exportar escena** y luego **Importar escena** con el archivo JSON.

## Desarrollo

La vista previa de desarrollo, las pruebas y la compilación requieren Node.js 20 o posterior. No hay dependencias de npm que instalar.

| Tarea | Comando |
| --- | --- |
| Abrir la vista previa en `http://127.0.0.1:4174/` | `node tools/dev.mjs` |
| Ejecutar las pruebas | `node --test` |
| Generar los archivos para distribuir en `dist/` | `node tools/build.mjs` |

[`src/geometry/`](src/geometry/) contiene el modelo 3D y sus controles. [`src/data/angles.json`](src/data/angles.json) reúne las definiciones de los ángulos y [`src/shell/`](src/shell/) contiene la interfaz y la gestión de escenas.
