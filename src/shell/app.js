(function() {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const paths = {
    controls: 'M4 7h16M4 17h16M8 4v6M16 14v6',
    angles: 'M4 19h16M4 19 17 5M9 19a5 5 0 0 0-2-4',
    axes: 'M12 20V4m0 8L4 7m8 5 8-5M9 7l3-3 3 3M4 7l1 4m-1-4 4-1m12 1-1 4m1-4-4-1',
    scenes: 'M4 6h6l2 2h8v12H4zM4 6V4h6l2 2',
    camera: 'M4 7h4l2-3h4l2 3h4v13H4zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
    center: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5M12 8v8M8 12h8',
    expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
    info: 'M12 11v6m0-10v.1M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0',
    close: 'M6 6l12 12M6 18 18 6'
  };

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.65');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', paths[name]);
    svg.append(path);
    return svg;
  }
  const main = $('#geometry-root');
  if (!main || !window.flightLab) return;
  document.body.classList.add('av-ready');
  const hooks = make('div', 'av-system-hooks');
  hooks.hidden = true;
  const oldHeader = $('.topbar');
  const save = $('#save-scene'),
    load = $('#load-scene'),
    sceneInput = $('#scene-file');
  const capture = $('#capture'),
    center = $('#reset-camera'),
    rotate = $('#rotate-model');
  if (sceneInput) hooks.append(sceneInput);
  const header = make('header', 'av-header');
  const brand = make('div', 'av-brand');
  const logo = make('img', 'av-logo');
  logo.src = 'logo.png';
  logo.alt = 'Astroview: avión y ángulo de ataque';
  const wordmark = make('div', 'av-wordmark');
  wordmark.append(make('strong', '', 'Astroview Visor'), make('span', '', 'Ángulos de vuelo'));
  brand.append(logo, wordmark);
  const actions = make('div', 'av-header-actions');
  capture.replaceChildren(icon('camera'));
  capture.className = 'av-icon-button';
  capture.title = 'Guardar imagen';
  capture.setAttribute('aria-label', 'Guardar imagen');
  const about = make('button', 'av-icon-button');
  about.type = 'button';
  about.append(icon('info'));
  about.setAttribute('aria-label', 'Acerca de Astroview');
  actions.append(capture, about);
  header.append(brand, actions);
  oldHeader.replaceWith(header);
  const sidebar = main.querySelector('.sidebar'),
    workspace = main.querySelector('.workspace');
  const stage = $('#stage'),
    toolbar = main.querySelector('.geometry-toolbar');
  const guide = main.querySelector('.ag-study'),
    reading = main.querySelector('.ag-reading-help');
  const reference = $('#reference').closest('label'),
    focus = $('#angle-focus').closest('label');
  hooks.append(focus);
  const quick = make('div', 'av-quick-tools');
  reference.className = 'av-reference';
  if (reference.firstChild?.nodeType === Node.TEXT_NODE) reference.firstChild.textContent = 'Referencia';
  center.replaceChildren(icon('center'));
  center.className = 'av-icon-button';
  center.setAttribute('aria-label', 'Centrar vista');
  center.title = 'Centrar vista';
  rotate.textContent = 'Girar avión';
  rotate.className = 'av-rotate-button';
  rotate.title = 'Alternar entre girar el avión y mover la cámara';
  const expand = make('button', 'av-icon-button av-expand');
  expand.type = 'button';
  expand.append(icon('expand'));
  expand.setAttribute('aria-label', 'Ampliar visor');
  expand.setAttribute('aria-pressed', 'false');
  quick.append(reference, rotate, center, expand);
  const visual = make('section', 'av-visual');
  visual.setAttribute('aria-label', 'Visor 3D');
  visual.append(stage);
  const panels = make('div', 'av-panel-rack');
  const panelDefinitions = [
    ['controls', 'Mandos', 0],
    ['angles', 'Ángulos', null],
    ['axes', 'Ejes', 1],
    ['scenes', 'Escenas', 2]
  ];
  const paneNodes = new Map();
  for (const [key, label, index] of panelDefinitions) {
    const panel = make('section', 'av-pane');
    panel.id = 'av-pane-' + key;
    panel.dataset.page = key;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-label', label);
    const content = index === null ? guide : $('#geo-config-panel-' + index);
    content.hidden = false;
    panel.append(content);
    panels.append(panel);
    paneNodes.set(key, panel);
  }
  if (reading) {
    reading.classList.add('av-axis-reading');
    visual.append(reading)
  }
  sidebar.hidden = true;
  workspace.hidden = true;
  hooks.append(sidebar, workspace, toolbar);
  main.replaceChildren(quick, visual, panels);
  main.classList.add('av-main');
  document.body.append(hooks);
  const nav = make('nav', 'av-navigation');
  nav.setAttribute('aria-label', 'Herramientas del visor');
  let nativeImeVisible = false;
  const isEditable = element => Boolean(element?.matches('textarea,input[type="text"],input[type="search"],input[type="number"],input:not([type])'));

  function revealEditable() {
    if (isEditable(document.activeElement)) document.activeElement.scrollIntoView({
      block: 'center',
      behavior: 'instant'
    })
  }
  document.addEventListener('focusin', event => {
    if (isEditable(event.target)) {
      document.body.classList.add('av-editing');
      requestAnimationFrame(revealEditable)
    }
  });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!nativeImeVisible && !isEditable(document.activeElement)) document.body.classList.remove('av-editing')
  }, 0));
  window.addEventListener('astroview-ime', event => {
    nativeImeVisible = Boolean(event.detail);
    document.body.classList.toggle('av-editing', nativeImeVisible);
    if (nativeImeVisible) {
      requestAnimationFrame(revealEditable);
      setTimeout(revealEditable, 120)
    } else if (isEditable(document.activeElement)) document.activeElement.blur();
  });
  const navButtons = new Map();
  for (const [key, label] of panelDefinitions) {
    const button = make('button', 'av-nav-button');
    button.type = 'button';
    button.dataset.page = key;
    button.append(icon(key), make('span', '', label));
    button.setAttribute('aria-controls', 'av-pane-' + key);
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => openPage(key);
    navButtons.set(key, button);
    nav.append(button);
  }
  document.body.append(nav);
  let currentPage = 'angles';

  function openPage(key) {
    if (!paneNodes.has(key)) return;
    currentPage = key;
    document.body.dataset.avPage = key;
    document.body.classList.remove('av-expanded');
    expand.setAttribute('aria-pressed', 'false');
    for (const [name, node] of paneNodes) {
      node.hidden = name !== key;
      node.setAttribute('aria-hidden', String(name !== key))
    }
    for (const [name, button] of navButtons) button.setAttribute('aria-pressed', String(name === key));
    paneNodes.get(key).firstElementChild.hidden = false;
  }
  expand.onclick = () => {
    const expanded = document.body.classList.toggle('av-expanded');
    expand.setAttribute('aria-pressed', String(expanded));
    expand.setAttribute('aria-label', expanded ? 'Volver a los controles' : 'Ampliar visor');
  };

  function updateTouchHint() {
    const active = rotate.getAttribute('aria-pressed') === 'true';
    $('#mouse-hint').textContent = active ? 'Arrastra para girar el avión' : 'Arrastra para orbitar · Pellizca para acercar';
  }
  rotate.addEventListener('click', updateTouchHint);
  updateTouchHint();
  const controls = paneNodes.get('controls');
  const intro = controls.querySelector('.muted');
  if (intro) intro.textContent = 'Ajusta cinco ángulos independientes. Los demás se calculan automáticamente.';
  const heading = controls.querySelector('.section-title h2');
  if (heading) heading.textContent = 'Orientación del avión';
  const axes = paneNodes.get('axes');
  const axesHeading = axes.querySelector('.section-title h2');
  if (axesHeading) axesHeading.textContent = 'Ejes y planos';
  const planeNames = {
    symmetry: 'Simetría del cuerpo (x–z)',
    transverse: 'Transversal del cuerpo (y–z)',
    bodywing: 'Plano del cuerpo (x–y)',
    windsymmetry: 'Plano de viento (x–z)',
    windtransverse: 'Transversal de viento (y–z)',
    projection: 'Proyección horizontal del eje y del cuerpo',
    intersection: 'Referencia horizontal del cuerpo',
    turnNormal: 'Referencia horizontal de la velocidad'
  };
  for (const [key, label] of Object.entries(planeNames)) {
    const row = $('#flag-' + key)?.parentElement;
    if (row?.lastChild?.nodeType === Node.TEXT_NODE) row.lastChild.textContent = label;
  }
  for (const summary of axes.querySelectorAll('summary'))
    if (summary.textContent.includes('Convenciones del tema')) summary.textContent = 'Convenciones del visor';
  const scenePane = paneNodes.get('scenes');
  const sceneHeading = scenePane.querySelector('.section-title h2');
  if (sceneHeading) sceneHeading.textContent = 'Escenas para explorar';
  const sceneActions = make('div', 'av-scene-actions');
  save.textContent = 'Exportar escena';
  load.textContent = 'Importar escena';
  sceneActions.append(save, load);
  scenePane.append(sceneActions);
  const library = make('section', 'av-library');
  library.append(make('div', 'av-eyebrow', 'TUS ESCENAS'), make('h2', '', 'Escenas guardadas'));
  const libraryDescription = make('p', '', 'Guarda una orientación y los ángulos que quieres comparar.');
  library.append(libraryDescription);
  const form = make('form', 'av-save-form'),
    nameInput = make('input', '');
  nameInput.type = 'text';
  nameInput.maxLength = 40;
  nameInput.placeholder = 'Nombre de la escena';
  nameInput.setAttribute('aria-label', 'Nombre de la escena');
  const add = make('button', 'av-primary', 'Guardar');
  add.type = 'submit';
  form.append(nameInput, add);
  library.append(form);
  const libraryList = make('div', 'av-library-list');
  library.append(libraryList);
  scenePane.append(library);
  const LIBRARY_KEY = window.AstroviewSceneLibrary.KEY;
  const sceneLibrary = window.AstroviewSceneLibrary.create(localStorage);

  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 2500)
  }

  function renderLibrary() {
    libraryList.replaceChildren();
    let collection;
    try { collection = sceneLibrary.list(); add.disabled = false; }
    catch (error) { libraryList.append(make('p','av-empty-library',error.message)); add.disabled = true; return; }
    if (!collection.length) {
      libraryList.append(make('p', 'av-empty-library', 'Aún no hay escenas guardadas.'));
      return
    }
    for (const item of collection) {
      const row = make('div', 'av-library-item'),
        restore = make('button', 'av-library-restore');
      restore.type = 'button';
      restore.append(icon('scenes'), make('span', '', item.name));
      restore.onclick = () => {
        try {
          window.flightLab.importScene(item.scene);
          openPage('angles');
          toast('Escena restaurada')
        } catch {
          toast('No se pudo abrir esta escena')
        }
      };
      const remove = make('button', 'av-library-remove');
      remove.type = 'button';
      remove.append(icon('close'));
      remove.setAttribute('aria-label', 'Eliminar ' + item.name);
      remove.onclick = () => {
        try { sceneLibrary.remove(item.id); renderLibrary(); toast('Escena eliminada'); }
        catch { toast('No se pudo eliminar la escena. Se conserva el archivo anterior.'); }
      };
      row.append(restore, remove);
      libraryList.append(row);
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      return
    }
    try {
      sceneLibrary.save(name, JSON.parse(window.flightLab.exportScene()));
      nameInput.value = '';
      nameInput.blur();
      renderLibrary();
      toast('Escena guardada')
    } catch (error) {
      toast(error.message || 'No se pudo guardar la escena');
    }
  };
  renderLibrary();
  window.addEventListener('storage', event => { if (event.key === LIBRARY_KEY || event.key === null) renderLibrary(); });
  const dialog = make('dialog', 'av-about');
  const close = make('button', 'av-icon-button av-about-close');
  close.type = 'button';
  close.append(icon('close'));
  close.setAttribute('aria-label', 'Cerrar información');
  const aboutLogo = logo.cloneNode();
  aboutLogo.className = 'av-about-logo';
  dialog.append(
    close,
    aboutLogo,
    make('h2', '', 'Astroview Visor'),
    make('p', '', 'Compara ocho ángulos de vuelo en 3D. Cambia el sistema de referencia, superpone ángulos y guarda escenas para revisarlas después.'),
    make('div', 'av-about-version', 'Versión ' + window.AstroviewVersion + ' · Funciona sin conexión')
  );
  document.body.append(dialog);
  about.onclick = () => dialog.showModal();
  close.onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  });
  guide.addEventListener('click', event => {
    if (event.target.closest('.ag-visible-angle')) requestAnimationFrame(() => guide.querySelector('.ag-content').scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    }))
  });
  function handleBack() {
    if (dialog.open) {
      dialog.close();
      return true;
    }
    if (document.body.classList.contains('av-expanded')) {
      expand.click();
      return true;
    }
    if (currentPage !== 'angles') {
      openPage('angles');
      return true;
    }
    return false;
  }

  window.AstroviewApp = {openPage, handleBack};
  window.astroviewBack = handleBack;
  openPage('angles');
})();
