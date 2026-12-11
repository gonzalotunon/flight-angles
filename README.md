# Ángulos de vuelo

**Ángulos de Euler, ataque y resbalamiento en 3D.** Gira el avión, cambia el sistema de referencia y observa entre qué ejes y planos se mide cada uno de los ocho ángulos.

**[Descargar Ángulos de vuelo para PC](https://github.com/gonzalotunon/angulos-de-vuelo/releases/latest)**

Descarga el archivo `-PC.zip` de **Assets**, extráelo y abre `Angulos-de-vuelo/index.html` con doble clic. Funciona sin instalación y sin conexión en un navegador con WebGL.

![Ángulos de vuelo mostrando el ángulo de balance del avión y sus referencias geométricas](docs/visor.png)

## Qué puedes hacer

- Ajusta la orientación del avión y de la velocidad. El visor calcula los ángulos relacionados.
- Superpone varios ángulos y consulta sus fórmulas y construcciones equivalentes.
- Alterna entre los cinco sistemas de referencia y muestra los ejes y planos que te interesen.
- Guarda escenas en el navegador o expórtalas como JSON para compartirlas.

<details>
<summary>Desarrollo</summary>

Se requiere Node.js 20 o posterior. El proyecto no usa dependencias de npm.

| Tarea | Comando |
| --- | --- |
| Vista previa local | `node tools/dev.mjs` |
| Pruebas | `node --test` |
| Compilación en `dist/` | `node tools/build.mjs` |
| HTML portátil en `dist/portable/index.html` | `node tools/build.mjs --portable` |

La vista previa se abre en `http://127.0.0.1:4174/`. En Windows puedes usar `Probar visor.cmd` y `Detener vista previa.cmd`.

El modelo y los controles están en [`src/geometry/`](src/geometry/). Las definiciones se editan en [`src/data/angles.json`](src/data/angles.json) y la interfaz y las escenas en [`src/shell/`](src/shell/). Conserva el orden de ensamblado de [`tools/build.mjs`](tools/build.mjs) y la compatibilidad con las escenas existentes.

</details>

Three.js r170 y OrbitControls se incluyen bajo la [licencia MIT de Three.js](vendor/LICENSE-Three.js.txt). [Procedencia de la biblioteca](vendor/provenance.json).
