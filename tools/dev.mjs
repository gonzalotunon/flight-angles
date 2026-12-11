import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { root } from './build.mjs';

const host = '127.0.0.1';
const port = Number(process.env.ANGULOS_DE_VUELO_PORT || 4174);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Puerto inválido.');
const clients = new Set();
let buildRevision = 0;
const snapshots = new Map();
async function buildLatest() {
  const revision = buildRevision++;
  const {build} = await import(`./build.mjs?dev=${revision}`);
  const next = await build();
  const assets = new Map(await Promise.all(next.files.map(async name => [name, await readFile(path.join(root, 'dist', name))])));
  snapshots.set(next.id, {manifest: next, assets});
  while (snapshots.size > 4) snapshots.delete(snapshots.keys().next().value);
  return next;
}
let manifest = await buildLatest();
let buildError = null;
let dirty = false;
let building = false;
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

function send(event, data) {
  for (const response of clients) response.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
async function rebuild() {
  dirty = true;
  if (building) return;
  building = true;
  while (dirty) {
    dirty = false;
    try {
      const next = await buildLatest();
      const changed = next.id !== manifest.id;
      manifest = next;
      buildError = null;
      if (changed) { console.log(`Actualizado ${manifest.id}`); send('reload', manifest); }
      else send('ready', manifest);
    } catch (error) {
      buildError = error.message;
      console.error(buildError);
      send('build-error', { message: buildError });
    }
  }
  building = false;
}

const server = http.createServer(async (request, response) => {
  // Local preview only. Reject DNS rebinding and never expose the workspace.
  if (![`${host}:${port}`, `localhost:${port}`].includes(request.headers.host)) {
    response.writeHead(403).end('Acceso local requerido.'); return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405).end(); return; }
  let pathname, requestUrl;
  try { requestUrl = new URL(request.url, `http://${host}:${port}`); pathname = decodeURIComponent(requestUrl.pathname); }
  catch { response.writeHead(400).end(); return; }
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (pathname === '/__dev/status') {
    response.setHeader('Content-Type', mime['.json']);
    response.end(JSON.stringify({ app: 'angulos-de-vuelo-dev', root, pid: process.pid, id: manifest.id, error: buildError })); return;
  }
  if (pathname === '/__dev/events') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', Connection: 'keep-alive' });
    clients.add(response);
    response.write(`event: ready\ndata: ${JSON.stringify(manifest)}\n\n`);
    if (buildError) response.write(`event: build-error\ndata: ${JSON.stringify({ message: buildError })}\n\n`);
    request.on('close', () => clients.delete(response)); return;
  }
  try {
    const extra = { '/preview.html': 'preview/index.html', '/__dev/client.js': 'tools/dev-client.js' };
    let file, content, served = manifest;
    if (extra[pathname]) file = path.join(root, extra[pathname]);
    else {
      const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
      const requestedBuild = requestUrl.searchParams.get('build');
      const snapshot = snapshots.get(requestedBuild || manifest.id);
      if (!snapshot) { response.writeHead(409).end('Recarga la vista para usar la versión actual.'); return; }
      served = snapshot.manifest;
      // A build manifest is also the allowlist. No src, signing, docs, or logs.
      if (![...served.files, 'build.json'].includes(relative)) { response.writeHead(404).end('No encontrado'); return; }
      file = path.join(root, 'dist', relative);
      content = relative === 'build.json' ? Buffer.from(JSON.stringify(served)) : snapshot.assets.get(relative);
    }
    content ??= await readFile(file);
    if (path.basename(file) === 'index.html' && file.startsWith(path.join(root, 'dist'))) {
      content = content.toString().replace(/((?:src|href)=["'])([^"']+\.(?:js|css))(["'])/g, `$1$2?build=${served.id}$3`)
        .replace('</body>', `<script src="/__dev/client.js" data-build="${served.id}"></script></body>`);
    }
    response.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch { response.writeHead(404).end('No encontrado'); }
});

server.on('error', error => { console.error(`No se puede abrir el puerto ${port}: ${error.message}`); process.exitCode = 1; });
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, host, resolve); });
await mkdir(path.join(root, '.dev'), { recursive: true });
await writeFile(path.join(root, '.dev/server.json'), JSON.stringify({ pid: process.pid, root, port, started: Date.now() }));
console.log(`Ángulos de vuelo · http://${host}:${port}/preview.html`);
let debounce;
const watchers = ['src', 'vendor', 'preview'].map(folder => watch(path.join(root, folder), { recursive: true }, (_event, filename) => {
  if (!filename || /(?:~|\.tmp|\.swp)$/.test(filename.toString())) return;
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    if (folder === 'preview') send('preview-reload', {});
    else rebuild();
  }, 180);
}));
function buildConfigurationChanged() { clearTimeout(debounce); debounce = setTimeout(rebuild,180); }
watchers.push(watch(path.join(root,'tools'),(_event,filename)=>{if(filename?.toString()==='build.mjs')buildConfigurationChanged();}));
watchers.push(watch(root,(_event,filename)=>{if(filename?.toString()==='package.json')buildConfigurationChanged();}));
const heartbeat = setInterval(() => { for (const client of clients) client.write(': keepalive\n\n'); }, 20000);
function stop() {
  clearInterval(heartbeat);
  clearTimeout(debounce);
  watchers.forEach(watcher => watcher.close());
  clients.forEach(client => client.end());
  server.close(() => process.exit(0));
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
