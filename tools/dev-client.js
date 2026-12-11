// Served only by the PC development server. Never included in dist or the APK.
(() => {
  const build = document.currentScript.dataset.build;
  const key = 'astroview-visor-dev-session';
  try {
    const previous = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (previous?.scene) window.flightLab.importScene(previous.scene);
    if (previous?.page) window.AstroviewApp.openPage(previous.page);
    if (previous?.section) window.AstroviewApp.openSection(previous.section);
    if (previous?.collection) window.AstroviewCollection?.restoreState?.(previous.collection);
    if (previous?.academy) window.AstroviewAcademy?.restoreState?.(previous.academy);
    sessionStorage.removeItem(key);
  } catch (error) { console.warn('No se pudo recuperar la sesión de pruebas.', error); }
  function preserve() {
    try { sessionStorage.setItem(key, JSON.stringify({ scene: window.flightLab.exportScene(), page: document.body.dataset.avPage, section: window.AstroviewApp.getSection(), collection: window.AstroviewCollection?.getState?.(), academy: window.AstroviewAcademy?.getState?.() })); }
    catch { /* Scene saving in the application remains available. */ }
  }
  function notify(type, extra = {}) {
    window.parent.postMessage({ app: 'astroview-visor-dev', type, ...extra }, location.origin);
  }
  const events = new EventSource('/__dev/events');
  events.addEventListener('ready', event => {
    const current = JSON.parse(event.data);
    if (current.id !== build) { preserve(); location.reload(); return; }
    document.getElementById('astroview-build-error')?.remove();
    notify('connected', { id: current.id });
  });
  events.addEventListener('reload', () => { preserve(); location.reload(); });
  events.addEventListener('build-error', event => {
    const message = JSON.parse(event.data).message;
    let panel = document.getElementById('astroview-build-error');
    if (!panel) {
      panel = document.createElement('div'); panel.id = 'astroview-build-error';
      Object.assign(panel.style, { position: 'fixed', inset: '10px 10px auto', zIndex: '99999', padding: '14px', background: '#741f31', color: 'white', font: '13px system-ui', borderRadius: '8px', whiteSpace: 'pre-wrap' });
      document.body.append(panel);
    }
    panel.textContent = 'Revisa el último cambio. Se mantiene la versión anterior.\n' + message;
    notify('build-error', { message });
  });
  events.onerror = () => notify('disconnected');
  window.addEventListener('pagehide', preserve);
  window.addEventListener('error', event => notify('runtime-error', { message: event.message }));
  window.addEventListener('unhandledrejection', event => notify('runtime-error', { message: String(event.reason) }));
})();
