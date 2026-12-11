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
  if (!main || !window.FlightAnglesGeometry) return;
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
  logo.src = __FLIGHT_ANGLES_LOGO_URL__;
  logo.alt = 'Aircraft and angle of attack';
  const wordmark = make('div', 'av-wordmark');
  wordmark.append(make('strong', '', 'Flight Angles'), make('span', '', 'Euler angles, angle of attack, and sideslip'));
  brand.append(logo, wordmark);
  const actions = make('div', 'av-header-actions');
  capture.replaceChildren(icon('camera'));
  capture.className = 'av-icon-button';
  capture.title = 'Save image';
  capture.setAttribute('aria-label', 'Save image');
  const about = make('button', 'av-icon-button');
  about.type = 'button';
  about.append(icon('info'));
  about.setAttribute('aria-label', 'About Flight Angles');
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
  if (reference.firstChild?.nodeType === Node.TEXT_NODE) reference.firstChild.textContent = 'Reference';
  center.replaceChildren(icon('center'));
  center.className = 'av-icon-button';
  center.setAttribute('aria-label', 'Reset view');
  center.title = 'Reset view';
  rotate.textContent = 'Rotate aircraft';
  rotate.className = 'av-rotate-button';
  rotate.title = 'Switch between rotating the aircraft and orbiting the camera';
  const expand = make('button', 'av-icon-button av-expand');
  expand.type = 'button';
  expand.append(icon('expand'));
  expand.setAttribute('aria-label', 'Expand viewer');
  expand.setAttribute('aria-pressed', 'false');
  quick.append(reference, rotate, center, expand);
  const visual = make('section', 'av-visual');
  visual.setAttribute('aria-label', '3D viewer');
  visual.append(stage);
  const panels = make('div', 'av-panel-rack');
  const panelDefinitions = [
    ['controls', 'Controls', 0],
    ['angles', 'Angles', null],
    ['axes', 'Axes', 1],
    ['scenes', 'Scenes', 2]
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
  nav.setAttribute('aria-label', 'Viewer controls');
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
    if (!isEditable(document.activeElement)) document.body.classList.remove('av-editing')
  }, 0));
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
    expand.setAttribute('aria-label', expanded ? 'Return to controls' : 'Expand viewer');
  };

  const touchInput = window.matchMedia('(pointer: coarse)');
  function updatePointerHint() {
    const active = rotate.getAttribute('aria-pressed') === 'true';
    const drag = active ? 'Drag to rotate the aircraft' : 'Drag to orbit';
    const zoom = touchInput.matches ? 'Pinch to zoom' : 'Scroll to zoom';
    $('#mouse-hint').textContent = [drag, zoom].join(' · ');
  }
  rotate.addEventListener('click', updatePointerHint);
  touchInput.addEventListener('change', updatePointerHint);
  updatePointerHint();
  const controls = paneNodes.get('controls');
  const intro = controls.querySelector('.muted');
  if (intro) intro.textContent = 'Adjust five independent angles. The viewer calculates the rest.';
  const heading = controls.querySelector('.section-title h2');
  if (heading) heading.textContent = 'Aircraft orientation';
  const axes = paneNodes.get('axes');
  const axesHeading = axes.querySelector('.section-title h2');
  if (axesHeading) axesHeading.textContent = 'Axes and planes';
  const planeNames = {
    symmetry: 'Body symmetry plane (x–z)',
    transverse: 'Body transverse plane (y–z)',
    bodywing: 'Body plane (x–y)',
    windsymmetry: 'Wind plane (x–z)',
    windtransverse: 'Wind transverse plane (y–z)',
    projection: 'Horizontal projection of the body y-axis',
    intersection: 'Body horizontal reference',
    turnNormal: 'Wind horizontal reference'
  };
  for (const [key, label] of Object.entries(planeNames)) {
    const row = $('#flag-' + key)?.parentElement;
    if (row?.lastChild?.nodeType === Node.TEXT_NODE) row.lastChild.textContent = label;
  }
  const scenePane = paneNodes.get('scenes');
  const sceneHeading = scenePane.querySelector('.section-title h2');
  if (sceneHeading) sceneHeading.textContent = 'Example scenes';
  const sceneActions = make('div', 'av-scene-actions');
  save.textContent = 'Export scene';
  load.textContent = 'Import scene';
  sceneActions.append(save, load);
  scenePane.append(sceneActions);
  const library = make('section', 'av-library');
  library.append(make('div', 'av-eyebrow', 'YOUR SCENES'), make('h2', '', 'Saved scenes'));
  const libraryDescription = make('p', '', 'Save an orientation and the angles you want to compare.');
  library.append(libraryDescription);
  const form = make('form', 'av-save-form'),
    nameInput = make('input', '');
  nameInput.type = 'text';
  nameInput.maxLength = 40;
  nameInput.placeholder = 'Scene name';
  nameInput.setAttribute('aria-label', 'Scene name');
  const add = make('button', 'av-primary', 'Save');
  add.type = 'submit';
  form.append(nameInput, add);
  library.append(form);
  const libraryList = make('div', 'av-library-list');
  library.append(libraryList);
  scenePane.append(library);
  const LIBRARY_KEY = window.FlightAnglesSceneLibrary.KEY;
  const sceneLibrary = window.FlightAnglesSceneLibrary.create(localStorage);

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
      libraryList.append(make('p', 'av-empty-library', 'No saved scenes yet.'));
      return
    }
    for (const item of collection) {
      const row = make('div', 'av-library-item'),
        restore = make('button', 'av-library-restore');
      restore.type = 'button';
      restore.append(icon('scenes'), make('span', '', item.name));
      restore.onclick = () => {
        try {
          window.FlightAnglesGeometry.importScene(item.scene);
          openPage('angles');
          toast('Scene restored')
        } catch {
          toast('Could not open this scene')
        }
      };
      const remove = make('button', 'av-library-remove');
      remove.type = 'button';
      remove.append(icon('close'));
      remove.setAttribute('aria-label', 'Delete ' + item.name);
      remove.onclick = () => {
        try { sceneLibrary.remove(item.id); renderLibrary(); toast('Scene deleted'); }
        catch { toast('Could not delete the scene. The saved library is unchanged.'); }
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
      sceneLibrary.save(name, JSON.parse(window.FlightAnglesGeometry.exportScene()));
      nameInput.value = '';
      nameInput.blur();
      renderLibrary();
      toast('Scene saved')
    } catch (error) {
      toast(error.message || 'Could not save the scene');
    }
  };
  renderLibrary();
  window.addEventListener('storage', event => { if (event.key === LIBRARY_KEY || event.key === null) renderLibrary(); });
  const dialog = make('dialog', 'av-about');
  const close = make('button', 'av-icon-button av-about-close');
  close.type = 'button';
  close.append(icon('close'));
  close.setAttribute('aria-label', 'Close information');
  const aboutLogo = logo.cloneNode();
  aboutLogo.className = 'av-about-logo';
  dialog.append(
    close,
    aboutLogo,
    make('h2', '', 'Flight Angles'),
    make('p', '', 'Compare eight flight angles in 3D. Switch reference frames, display angles together, and save scenes to revisit later.'),
    make('div', 'av-about-version', 'Version ' + window.FlightAnglesVersion + ' · Works offline')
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

  window.FlightAnglesApp = {openPage, handleBack};
  window.flightAnglesBack = handleBack;
  openPage('angles');
})();
