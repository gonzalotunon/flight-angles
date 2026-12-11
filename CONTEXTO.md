# Astroview Visor · continuar en otro PC

## Abrir el visor

- Descomprime la carpeta completa. Abre **dist/index.html** en el navegador para probar la versión ya preparada.
- Para trabajar en el código, instala Node.js 20 o posterior. En Windows ejecuta **Probar visor.cmd**. También puedes ejecutar `node tools/dev.mjs` en la carpeta y abrir http://127.0.0.1:4174/.
- `node --test` ejecuta las pruebas y `node tools/build.mjs` vuelve a generar `dist/`. No se necesita instalar paquetes npm.

## Estado y alcance

- El proyecto activo es **Astroview Visor**, solo para PC. Es el antiguo Laboratorio de ángulos, separado de Astroview y del simulador universitario.
- Incluye ocho ángulos con selección simultánea, cinco sistemas de referencia, fórmulas, subíndices, mandos, ejes y escenas. La vista horizontal coloca los ajustes a la izquierda y el avión a la derecha, con unos dos tercios del ancho para la escena. El botón **Ampliar visor** ocupa todo el ancho.
- Las escenas personales se guardan en el navegador. Para trasladarlas, carga cada escena en el PC original, usa **Escenas → Exportar escena** y abre el JSON con **Importar escena** en el otro PC.
- El ZIP incluye el repositorio Git local en `main`. Todavía no tiene un remoto de GitHub asignado.

## Para retomar con Codex

Abre la carpeta **Astroview-Visor** como proyecto y pide que lea **AGENTS.md**, **README.md** y este archivo. El código editable está en `src/`: `index.html` para la estructura, `styles/app.css` para la distribución, `geometry/` para el motor 3D y `data/angles.json` para las explicaciones. `dist/` se genera a partir del código fuente.
