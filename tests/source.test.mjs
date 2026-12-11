import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script, createContext, runInContext} from 'node:vm';
import {build} from '../tools/build.mjs';

const project = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, project), 'utf8').replace(/\r\n/g, '\n');
const vendor = read('vendor/three-orbit-r170.js');
const geometryOrder = ['catalog', 'math', 'aircraft', 'constructions', 'viewer', 'ui'];
const geometrySources = geometryOrder.map(name => read(`src/geometry/${name}.js`));
const geometryBundle = `(() => {\n${vendor}\n${geometrySources.join('\n')}\n})();`;
const angleKeys = ['psi', 'theta', 'phi', 'chi', 'gamma', 'mu', 'alpha', 'beta'];
const definitions = JSON.parse(read('src/data/angles.json'));

function near(actual, expected, message = '', tolerance = 1e-11) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `${message}: expected ${expected}, received ${actual}`);
}

function vectorNear(actual, expected, message = '', tolerance = 1e-11) {
  assert.equal(actual.length, expected.length, `${message}: dimension`);
  expected.forEach((value, index) => near(actual[index], value, `${message}[${index}]`, tolerance));
}

// The mathematical source has no browser dependencies; expose only its pure API.
const mathContext = createContext({});
runInContext(`${read('src/geometry/math.js')}\n globalThis.geometry = {Li, Ii, Or, dd, ri, Rn, Di};`, mathContext);
const math = mathContext.geometry;

test('bundled Three.js and OrbitControls match their recorded provenance', () => {
  const provenance = JSON.parse(read('vendor/provenance.json'));
  assert.match(provenance.sha256, /^[0-9a-f]{64}$/);
  // Git and Windows editors may change CRLF; the recorded hash uses LF content.
  assert.equal(createHash('sha256').update(vendor, 'utf8').digest('hex'), provenance.sha256);
  assert.match(vendor, /Copyright 2010-2024 Three\.js Authors/);
  assert.match(vendor, /SPDX-License-Identifier: MIT/);
});

test('the production-order geometry scope parses as one classic script', () => {
  assert.doesNotThrow(() => new Script(geometryBundle, {filename: 'flight-angles-geometry.js'}));
  for (const [index, name] of geometryOrder.entries()) {
    assert.doesNotThrow(() => new Script(geometrySources[index], {filename: `${name}.js`}));
  }
});

test('the eight editable angle definitions retain the teaching content contract', () => {
  assert.deepEqual(Object.keys(definitions).sort(), [...angleKeys].sort());
  const symbols = {psi: 'ψ', theta: 'θ', phi: 'φ', chi: 'χ', gamma: 'γ', mu: 'μ', alpha: 'α', beta: 'β'};
  const families = {body: 0, wind: 0, relative: 0};
  for (const key of angleKeys) {
    const definition = definitions[key];
    assert.equal(definition.symbol, symbols[key], `${key}: Greek symbol`);
    assert.ok(Object.hasOwn(families, definition.family), `${key}: angle family`);
    families[definition.family]++;
    for (const field of ['name', 'description', 'from', 'to', 'plane', 'positive', 'confusionTitle', 'confusion', 'technicalNote']) {
      assert.equal(typeof definition[field], 'string', `${key}.${field}: plain text`);
      assert.ok(definition[field].trim().length > 0, `${key}.${field}: nonempty explanation`);
    }
  }
  assert.deepEqual(families, {body: 3, wind: 3, relative: 2});
});

test('the guide accepts the JSON definitions and the application shell parses', () => {
  const guide = read('src/guide/angle-guide.js');
  const placeholder = '__ANGULOS_DE_VUELO_ANGLE_DEFINITIONS__';
  assert.equal(guide.split(placeholder).length - 1, 1, 'one definitions insertion point');
  const populated = guide.replace(placeholder, JSON.stringify(definitions));
  assert.doesNotThrow(() => new Script(populated, {filename: 'angle-guide.js'}));
  assert.doesNotThrow(() => new Script(read('src/shell/app.js'), {filename: 'app.js'}));
});

test('the HTML template contains no inline executable code or simulator pages', () => {
  const template = read('src/index.html');
  for (const match of template.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    assert.equal(match[2].trim(), '', 'JavaScript belongs in the editable source files');
  }
  assert.doesNotMatch(template, /\son[a-z]+\s*=/i, 'no inline event handlers');
  assert.doesNotMatch(template, /\bid\s*=\s*["'](?:simulation-root|model-root|tab-simulation|tab-model|sim-[^"']*)["']/i);
  assert.equal(template.split('<!-- ANGULOS-DE-VUELO:STYLES -->').length - 1, 1);
  assert.equal(template.split('<!-- ANGULOS-DE-VUELO:SCRIPTS -->').length - 1, 1);
  const ids = [...template.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'static element IDs must be unique');
  for (const id of ['geometry-root', 'viewport', 'angle-controls', 'angle-focus', 'focus-formula', 'scene-file']) {
    assert.ok(ids.includes(id), `required geometry hook: ${id}`);
  }
  assert.doesNotMatch(geometrySources.join('\n'), /#sim-|simulation-root|model-root/);
});

test('the portable build ships an executable HTML with its styles, logo and license embedded', async () => {
  const manifest = await build({portable: true});
  assert.deepEqual(manifest.files, ['index.html']);
  const html = read('dist/portable/index.html');
  assert.match(html, /<style>[\s\S]+?<\/style>/i);
  assert.doesNotMatch(html, /<script\b[^>]+\bsrc\s*=|<link\b[^>]+\brel=["']stylesheet["']/i);
  assert.match(html, /logo\.src = "data:image\/png;base64,/);
  assert.ok(html.includes(read('vendor/LICENSE-Three.js.txt').trim()));
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length > 0);
  for (const [, source] of scripts) assert.doesNotThrow(() => new Script(source));
});

test('axis rotations preserve the north-east-down sign conventions', () => {
  vectorNear(math.ri(math.Li(0, 0, 0), [1, 0, 0]), [1, 0, 0], 'zero orientation points north');
  vectorNear(math.ri(math.Li(90, 0, 0), [1, 0, 0]), [0, 1, 0], 'positive yaw points east');
  vectorNear(math.ri(math.Li(0, 30, 0), [1, 0, 0]), [Math.sqrt(3) / 2, 0, -0.5], 'positive pitch raises the nose');
  vectorNear(math.ri(math.Li(0, 0, 90), [0, 1, 0]), [0, 0, 1], 'positive roll lowers the right wing');
});

test('orientation matrices remain proper rotations, including inverted and vertical views', () => {
  const configurations = [[0, 0, 0], [35, 24, -52], [-151, -63, 117], [180, 0, 180], [23, 90, 47], [-72, -90, 19]];
  for (const angles of configurations) {
    const matrix = math.Li(...angles);
    for (let row = 0; row < 3; row++) for (let other = 0; other < 3; other++) {
      let dot = 0;
      for (let column = 0; column < 3; column++) dot += matrix[3 * row + column] * matrix[3 * other + column];
      near(dot, row === other ? 1 : 0, `orthogonality at ${angles}`);
    }
    const [a, b, c, d, e, f, g, h, i] = matrix;
    near(a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g), 1, `right-handed frame at ${angles}`);
    const recovered = math.Ii(matrix);
    vectorNear(math.Li(recovered.yaw, recovered.pitch, recovered.roll), matrix,
      `Euler representation preserves the physical orientation at ${angles}`, 1e-8);
  }
});

test('attack and sideslip retain their physical signs', () => {
  const attack = 12 * Math.PI / 180;
  vectorNear(math.ri(math.Or(12, 0), [1, 0, 0]), [Math.cos(attack), 0, Math.sin(attack)],
    'positive attack puts airspeed below the nose');
  const sideslip = 15 * Math.PI / 180;
  vectorNear(math.ri(math.Or(0, 15), [1, 0, 0]), [Math.cos(sideslip), Math.sin(sideslip), 0],
    'positive sideslip points airspeed toward the right wing');
});

test('symmetric planar flight and spatial body-to-wind conversion remain consistent', () => {
  const planar = math.dd({psi: 40, theta: 25, phi: 0, alpha: 7, beta: 0}, 'body');
  near(planar.angles.gamma, 18, 'in symmetric planar flight, pitch = attack + flight-path angle');
  near(planar.angles.chi, 40, 'planar flight preserves heading');
  near(planar.angles.mu, 0, 'planar flight has zero wind-axis roll');

  for (const fixture of [
    {psi: 20, theta: 30, phi: 40, alpha: 5, beta: 8},
    {psi: -145, theta: -23, phi: 117, alpha: 8, beta: -12},
    {psi: 180, theta: 0, phi: 180, alpha: 0, beta: 0}
  ]) {
    const fromBody = math.dd(fixture, 'body');
    const fromWind = math.dd(fromBody.angles, 'wind');
    vectorNear(fromWind.body, fromBody.body, 'switching independent angles preserves the aircraft');
    vectorNear(fromWind.wind, fromBody.wind, 'switching independent angles preserves airspeed orientation');
  }

  const banked = math.dd({psi: 0, theta: 20, phi: 40, alpha: 10, beta: 0}, 'body');
  assert.ok(Math.abs(banked.angles.phi - banked.angles.mu) > 0.1,
    'zero sideslip alone must not force body roll and wind roll to coincide');
});
