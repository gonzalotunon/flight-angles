import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';

export const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');
const geometryOrder = ['catalog', 'math', 'aircraft', 'constructions', 'viewer', 'ui'];
const styleOrder = ['base', 'guide', 'geometry-layout', 'app'];

function insertOnce(source, marker, content) {
  if (source.split(marker).length !== 2) throw new Error('Marcador inválido: ' + marker);
  return source.replace(marker, () => content);
}

function inlineElement(tag, source) {
  const parserTokens = tag === 'script' ? /<!--|<\/?script(?=[\s/>])/i : /<\/style(?=[\s/>])/i;
  if (parserTokens.test(source)) throw new Error(`El contenido de ${tag} contiene un delimitador HTML.`);
  return `<${tag}>\n${source}\n</${tag}>`;
}

export async function build({version, portable = false} = {}) {
  const [template, vendor, vendorLicense, geometry, styles, definitions, guide, frameLoop, sceneLibrary, shell, config, logo] =
    await Promise.all([
      read('src/index.html'),
      read('vendor/three-orbit-r170.js'),
      read('vendor/LICENSE-Three.js.txt'),
      Promise.all(geometryOrder.map(name => read(`src/geometry/${name}.js`))),
      Promise.all(styleOrder.map(name => read(`src/styles/${name}.css`))),
      read('src/data/angles.json'),
      read('src/guide/angle-guide.js'),
      read('src/runtime/frame-loop.js'),
      read('src/shell/scene-library.js'),
      read('src/shell/app.js'),
      read('package.json'),
      readFile(path.join(root, 'src/assets/logo.png'))
    ]);

  version ??= JSON.parse(config).version;
  if (typeof version !== 'string' || !/^[0-9A-Za-z][0-9A-Za-z._-]{0,63}$/.test(version)) {
    throw new Error('Versión de aplicación inválida.');
  }
  const logoUrl = portable ? `data:image/png;base64,${logo.toString('base64')}` : 'logo.png';
  const scripts = {
    'frame-loop.js': frameLoop,
    // The engine fragments and vendor aliases share this private scope.
    'geometry.js': `(()=>{\n${vendor}\n${geometry.join('\n')}\n})();\n`,
    'guide.js': insertOnce(guide, '__ANGULOS_DE_VUELO_ANGLE_DEFINITIONS__', JSON.stringify(JSON.parse(definitions))),
    'scene-library.js': sceneLibrary,
    'app.js': `window.FlightAnglesVersion = ${JSON.stringify(version)};\n`
      + insertOnce(shell, '__ANGULOS_DE_VUELO_LOGO_URL__', JSON.stringify(logoUrl))
  };
  for (const [filename, source] of Object.entries(scripts)) new Script(source, {filename});
  const css = styles.join('\n');
  const styleTag = portable ? inlineElement('style', css) : '<link rel="stylesheet" href="app.css">';
  const scriptTags = portable
    ? Object.entries(scripts).map(([name, source]) => inlineElement(
      'script', name === 'geometry.js' ? `/*\n${vendorLicense.trim()}\n*/\n${source}` : source
    ))
    : Object.keys(scripts).map(name => `<script src="${name}"></script>`);
  const html = insertOnce(
    insertOnce(template, '<!-- ANGULOS-DE-VUELO:STYLES -->', styleTag),
    '<!-- ANGULOS-DE-VUELO:SCRIPTS -->',
    scriptTags.join('\n')
  );
  const files = portable ? {'index.html': html} : {
    'index.html': html,
    ...scripts,
    'app.css': css,
    'logo.png': logo,
    'LICENSE-Three.js.txt': vendorLicense
  };
  const hash = createHash('sha256');
  for (const [name, content] of Object.entries(files)) hash.update(name).update(content);
  const manifest = {id: hash.digest('hex').slice(0, 16), version, files: Object.keys(files)};
  const destination = portable ? path.join(root, 'dist', 'portable') : path.join(root, 'dist');
  await mkdir(destination, {recursive: true});
  await Promise.all(Object.entries(files).map(([name, content]) => writeFile(path.join(destination, name), content)));
  if (!portable) await writeFile(path.join(destination, 'build.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const flag = process.argv.indexOf('--app-version');
    const version = flag < 0 ? undefined : process.argv[flag + 1];
    if (flag >= 0 && !version) throw new Error('Falta el valor de --app-version.');
    const portable = process.argv.includes('--portable');
    const manifest = await build({version, portable});
    const output = portable ? 'dist/portable/index.html' : 'dist/';
    console.log(`Ángulos de vuelo preparado en ${output} (${manifest.id})`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
