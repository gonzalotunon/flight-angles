// Served only by the PC development server.
(() => {
  const build = document.currentScript.dataset.build;
  const key = 'flight-angles-dev-session';
  try {
    const previous = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (previous?.scene) window.FlightAnglesGeometry.importScene(previous.scene);
    if (previous?.page) window.FlightAnglesApp.openPage(previous.page);
    sessionStorage.removeItem(key);
  } catch (error) { console.warn('Could not restore the development session.', error); }
  function preserve() {
    try {
      sessionStorage.setItem(key, JSON.stringify({
        scene: window.FlightAnglesGeometry.exportScene(),
        page: document.body.dataset.avPage
      }));
    }
    catch { /* Scene saving in the application remains available. */ }
  }
  function notify(type, extra = {}) {
    window.parent.postMessage({ app: 'flight-angles-dev', type, ...extra }, location.origin);
  }
  const events = new EventSource('/__dev/events');
  events.addEventListener('ready', event => {
    const current = JSON.parse(event.data);
    if (current.id !== build) { preserve(); location.reload(); return; }
    document.getElementById('flight-angles-build-error')?.remove();
    notify('connected', { id: current.id });
  });
  events.addEventListener('reload', () => { preserve(); location.reload(); });
  events.addEventListener('build-error', event => {
    const message = JSON.parse(event.data).message;
    let panel = document.getElementById('flight-angles-build-error');
    if (!panel) {
      panel = document.createElement('div'); panel.id = 'flight-angles-build-error';
      Object.assign(panel.style, { position: 'fixed', inset: '10px 10px auto', zIndex: '99999', padding: '14px', background: '#741f31', color: 'white', font: '13px system-ui', borderRadius: '8px', whiteSpace: 'pre-wrap' });
      document.body.append(panel);
    }
    panel.textContent = 'The build failed. The preview is still running the previous build.\n' + message;
    notify('build-error', { message });
  });
  events.onerror = () => notify('disconnected');
  window.addEventListener('pagehide', preserve);
  window.addEventListener('error', event => notify('runtime-error', { message: event.message }));
  window.addEventListener('unhandledrejection', event => notify('runtime-error', { message: String(event.reason) }));
})();
