# Astroview Visor

Visor 3D interactivo para estudiar los ocho ángulos que relacionan los ejes cuerpo, viento y horizonte local.

## Descargar y abrir

1. Abre la [última versión](https://github.com/gonzalotunon/astroview-visor/releases/latest) y descarga el archivo `Astroview-Visor.html` de **Assets**.
2. Haz doble clic en el archivo descargado para abrirlo en el navegador.

El HTML incluye los estilos, el modelo 3D y todos los recursos. Puedes moverlo o copiarlo a otro ordenador y abrirlo sin instalar nada ni conectarte a Internet. El navegador debe tener WebGL habilitado.

También puedes descargar `Astroview-Visor-v*-PC.zip`. Dentro encontrarás el mismo HTML con el nombre `index.html`. **Source code (zip)** contiene los archivos de desarrollo.

![Astroview Visor mostrando el ángulo de balance del avión y sus referencias geométricas](docs/visor.png)

## Uso

- **Mandos** permite cambiar la orientación del avión y de la velocidad. Los controles calculados se actualizan automáticamente.
- **Ángulos** permite superponer arcos y consultar sus definiciones, fórmulas y construcciones equivalentes.
- **Ejes** permite mostrar los cinco sistemas de referencia y los planos que ayudan a interpretar cada ángulo.
- **Escenas** permite guardar configuraciones en el navegador. Para trasladarlas a otro equipo, usa **Exportar escena** e **Importar escena** con el archivo JSON.

El visor representa la geometría de los ángulos de vuelo. La orientación del avión y la dirección de la velocidad aerodinámica se configuran mediante cinco ángulos independientes.

## Desarrollo

La vista previa de desarrollo, las pruebas y la compilación requieren Node.js 20 o posterior. No hay dependencias de npm que instalar.

| Tarea | Comando |
| --- | --- |
| Abrir la vista previa en `http://127.0.0.1:4174/` | `node tools/dev.mjs` |
| Ejecutar las pruebas | `node --test` |
| Compilar el visor con los recursos por separado en `dist/` | `node tools/build.mjs` |
| Generar el HTML portátil en `dist/portable/index.html` | `node tools/build.mjs --portable` |

En Windows, `Probar visor.cmd` y `Detener vista previa.cmd` abren y cierran el servidor de desarrollo. Para comprobar distintos tamaños de pantalla, abre `http://127.0.0.1:4174/preview.html`.

[`src/geometry/`](src/geometry/) contiene el modelo 3D y sus controles. [`src/data/angles.json`](src/data/angles.json) reúne las definiciones de los ángulos. [`src/shell/`](src/shell/) contiene la interfaz y la gestión de escenas. Conserva el orden de ensamblado de la geometría en [`tools/build.mjs`](tools/build.mjs) y la compatibilidad con los archivos de escena existentes.

## Dependencias de terceros

El visor incluye Three.js r170 y OrbitControls bajo la [licencia MIT de Three.js](vendor/LICENSE-Three.js.txt). [Procedencia de la biblioteca](vendor/provenance.json).
