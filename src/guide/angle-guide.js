(function() {
  "use strict";
  const definitions = __ANGULOS_DE_VUELO_ANGLE_DEFINITIONS__;
  const NS = "http://www.w3.org/1998/Math/MathML";
  const families = [
    ["body", "Cuerpo y horizonte", ["psi", "theta", "phi"]],
    ["wind", "Viento y horizonte", ["chi", "gamma", "mu"]],
    ["relative", "Cuerpo y viento", ["alpha", "beta"]]
  ];
  const angleColors = {
    psi: "#9a6417",
    theta: "#ce7124",
    phi: "#b84432",
    chi: "#126d9c",
    gamma: "#0b887e",
    mu: "#4f66b3",
    alpha: "#8152a3",
    beta: "#b64480"
  };
  const angleOrder = families.flatMap(family => family[2]);
  const formatAngle = value => Number.isFinite(value) ? value.toLocaleString("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }) + "°" : "—";
  let callbacks = {},
    nodes = null,
    lastState = null;

  function html(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function m(tag, ...children) {
    const node = document.createElementNS(NS, tag);
    children.flat(Infinity).forEach(child => {
      if (child !== null && child !== undefined) node.append(typeof child === "object" ? child : document.createTextNode(String(child)));
    });
    return node;
  }
  const mi = text => m("mi", text),
    mo = text => m("mo", text),
    mt = text => m("mtext", text);
  const row = (...children) => m("mrow", ...children);
  const axis = (name, frame) => m("msub", mi(name), mi(frame));
  const vector = () => m("mover", mi("V"), mo("→"));
  const dot = (a, b) => row(a, mo("·"), b);
  const call = (name, ...args) => row(m("mi", name), mo("("), args.flatMap((arg, index) => index ? [mo(","), arg] : [arg]), mo(")"));

  function block(label, ...children) {
    const node = m("math", row(...children));
    node.setAttribute("display", "block");
    node.setAttribute("aria-label", label);
    return node;
  }
  const math = {
    node: m,
    identifier: mi,
    operator: mo,
    text: mt,
    row,
    axis,
    vector,
    dot,
    call,
    block
  };

  function mainFormula(key, definition) {
    let from, to;
    switch (key) {
      case "psi":
        from = axis("x", "h");
        to = mt("morro");
        break;
      case "theta":
        from = mt("horizontal");
        to = axis("x", "b");
        break;
      case "phi":
        from = mt("horizontal");
        to = axis("y", "b");
        break;
      case "chi":
        from = axis("x", "h");
        to = mt("velocidad");
        break;
      case "gamma":
        from = mt("horizontal");
        to = axis("x", "w");
        break;
      case "mu":
        from = mt("horizontal");
        to = axis("y", "w");
        break;
      case "alpha":
        from = axis("x", "b");
        to = mt("proyección");
        break;
      case "beta":
        from = mt("proyección");
        to = axis("x", "w");
        break;
    }
    return block(`${definition.symbol}: ángulo orientado desde ${definition.from} hasta ${definition.to}`, mi(definition.symbol), mo("="), mo("∠"), mo("("), from, mo(","), to, mo(")"));
  }

  function technicalFormula(key, definition) {
    const component = (name, frame) => dot(axis(name, frame), axis("z", "h"));
    let expression;
    if (key === "psi" || key === "chi") {
      const frame = key === "psi" ? "b" : "w";
      expression = call("atan2", dot(axis("x", frame), axis("y", "h")), dot(axis("x", frame), axis("x", "h")));
    } else if (key === "theta" || key === "gamma") {
      expression = call("arcsen", row(mo("−"), component("x", key === "theta" ? "b" : "w")));
    } else if (key === "phi" || key === "mu") {
      const frame = key === "phi" ? "b" : "w";
      expression = call("atan2", component("y", frame), component("z", frame));
    } else if (key === "alpha") {
      expression = call("atan2", dot(vector(), axis("z", "b")), dot(vector(), axis("x", "b")));
    } else {
      expression = call("arcsen", m("mfrac", dot(vector(), axis("y", "b")), row(mo("‖"), vector(), mo("‖"))));
    }
    return block(`Fórmula en componentes para ${definition.name}`, mi(definition.symbol), mo("="), expression);
  }
  const notation = {
    psi: "x con subíndice h es el eje x del horizonte: apunta al norte. h significa horizonte. En esta fórmula, «morro» es su dirección vista desde arriba, sin componente vertical.",
    theta: "x con subíndice b es el eje x del cuerpo: apunta al morro. b significa cuerpo. «Horizontal» es la dirección que queda al quitar la componente vertical de ese eje.",
    phi: "y con subíndice b es el eje y del cuerpo: apunta al ala derecha. b significa cuerpo. «Horizontal» es la línea común del plano y–z del cuerpo con el plano horizontal, orientada como se indica en «Desde».",
    chi: "x con subíndice h es el eje x del horizonte: apunta al norte. h significa horizonte. «Velocidad» es aquí su dirección vista desde arriba, respecto al aire y sin componente vertical.",
    gamma: "x con subíndice w es el eje x del viento: sigue la velocidad respecto al aire. w significa viento. «Horizontal» es esa dirección después de quitar su componente vertical.",
    mu: "y con subíndice w es el eje y del viento. w significa viento. «Horizontal» es la línea común del plano y–z del viento con el plano horizontal, orientada como se indica en «Desde».",
    alpha: "x con subíndice b es el eje x del cuerpo: apunta al morro. b significa cuerpo. «Proyección» es la dirección de la velocidad respecto al aire después de quitar su componente lateral del cuerpo.",
    beta: "x con subíndice w es el eje x del viento: sigue la velocidad respecto al aire. w significa viento. «Proyección» es esa dirección después de quitar su componente lateral del cuerpo."
  };
  const symbolNames = {
    psi: "psi",
    theta: "theta (teta)",
    phi: "fi",
    chi: "ji",
    gamma: "gamma",
    mu: "mu",
    alpha: "alfa",
    beta: "beta"
  };

  function initialize(options = {}) {
    callbacks = options;
    if (nodes) {
      if (lastState) update(lastState);
      return;
    }
    const panel = document.querySelector("#geometry-root .study-panel");
    if (!panel) return;
    const original = Object.fromEntries(["focus-title", "focus-value", "focus-description", "focus-formula", "projection-note", "angle-occurrences", "angle-coincidences"].map(id => [id, document.getElementById(id)]));
    if (Object.values(original).some(node => !node)) return;
    const frames = {
      h: ["Horizonte local", "h"],
      b: ["Cuerpo", "b"],
      w: ["Viento", "w"],
      e: ["Tierra", "e"],
      i: ["Inercial", "I"]
    };
    for (const option of document.querySelectorAll("#reference option")) {
      const frame = frames[option.value];
      if (frame) option.textContent = `${frame[0]} (${frame[1]})`;
    }
    for (const [key, [name, suffix]] of Object.entries(frames)) {
      const control = document.getElementById(`flag-${key}`);
      if (control?.parentElement.lastChild?.nodeType === Node.TEXT_NODE)
        control.parentElement.lastChild.textContent = `${name} (${suffix})`;
    }
    const readingHelp = html("div", "ag-reading-help");
    readingHelp.append(html("strong", "", "Leer las etiquetas"));
    const readingExample = m("math", axis("x", "b"));
    readingExample.setAttribute("aria-label", "x con subíndice b");
    readingHelp.append(readingExample, html("span", "", "= eje x del cuerpo."));
    readingHelp.append(html("span", "ag-frame-key", "b: cuerpo · w: viento · h: horizonte · e: Tierra · I: inercial"));
    document.querySelector("#geometry-root .stage")?.after(readingHelp);
    panel.classList.add("ag-study");
    const heading = html("div", "ag-heading");
    const family = html("span", "ag-family");
    heading.append(family, original["focus-title"]);
    original["focus-value"].classList.add("ag-value");
    const header = html("div", "ag-header");
    header.append(heading, original["focus-value"]);
    const selectionHelp = html("div", "ag-selection-help");
    selectionHelp.append(html("p", "ag-multi-help", "Pulsa los ángulos que quieras ver juntos. Vuelve a pulsar para ocultarlos."));
    const selectionActions = html("div", "ag-multi-actions");
    const showAll = html("button", "ag-show-all", "Mostrar todos");
    const hideAll = html("button", "ag-hide-all", "Ocultar todos");
    showAll.type = hideAll.type = "button";
    showAll.addEventListener("click", () => callbacks.onFocus?.("all"));
    hideAll.addEventListener("click", () => callbacks.onFocus?.("none"));
    selectionActions.append(showAll, hideAll);
    selectionHelp.append(selectionActions);
    const nav = html("nav", "ag-angle-nav");
    nav.setAttribute("aria-label", "Mostrar u ocultar ángulos de forma independiente");
    const shortcutButtons = [];
    for (const [id, label, keys] of families) {
      const group = html("div", "ag-nav-group");
      group.dataset.family = id;
      group.append(html("span", "ag-nav-label", label));
      const buttons = html("div", "ag-nav-buttons");
      for (const key of keys) {
        const definition = definitions[key];
        const button = html("button", "ag-angle-shortcut");
        button.type = "button";
        button.dataset.angle = key;
        button.style.setProperty("--ag-angle-color", angleColors[key]);
        button.setAttribute("aria-label", `${definition.symbol}: ${definition.name}`);
        button.setAttribute("aria-pressed", "false");
        button.title = `${definition.symbol} · ${definition.name}`;
        button.append(html("span", "ag-shortcut-symbol", definition.symbol), html("span", "ag-shortcut-name", definition.name.replace(" del avión", "").replace(" de velocidad", "").replace("Ángulo de ataque", "Ataque")));
        button.addEventListener("click", () => callbacks.onToggle?.(key));
        buttons.append(button);
        shortcutButtons.push(button);
      }
      group.append(buttons);
      nav.append(group);
    }
    const visibleSection = html("section", "ag-visible-angles");
    visibleSection.setAttribute("aria-label", "Leyenda de ángulos visibles");
    const visibleHeader = html("div", "ag-visible-header");
    const visibleCount = html("span", "ag-visible-count");
    visibleHeader.append(html("h3", "", "Ángulos visibles"), visibleCount);
    const visibleList = html("div", "ag-visible-list");
    const visibleEmpty = html("p", "ag-visible-empty", "No hay arcos visibles. Pulsa uno de los ocho ángulos para mostrarlo.");
    const legendEntries = new Map();
    for (const key of angleOrder) {
      const definition = definitions[key];
      const button = html("button", "ag-visible-angle");
      button.type = "button";
      button.dataset.angle = key;
      button.style.setProperty("--ag-angle-color", angleColors[key]);
      const value = html("strong", "ag-visible-value");
      button.append(html("span", "ag-visible-symbol", definition.symbol), value, html("span", "ag-visible-explain", `Explicar ${definition.symbol}`));
      button.addEventListener("click", () => callbacks.onFocus?.(key));
      visibleList.append(button);
      legendEntries.set(key, {
        button,
        value
      });
    }
    visibleSection.append(visibleHeader, visibleList, visibleEmpty);
    const tools = html("div", "ag-tools");
    const isolate = html("button", "ag-isolate", "Aislar este ángulo");
    isolate.type = "button";
    isolate.addEventListener("click", () => callbacks.onIsolate?.());
    const secondaryLabel = html("label", "ag-secondary-control");
    const secondary = html("input");
    secondary.type = "checkbox";
    secondary.checked = false;
    secondary.addEventListener("change", () => callbacks.onSecondary?.(secondary.checked));
    secondaryLabel.append(secondary, document.createTextNode("Mostrar segundo arco"));
    tools.append(isolate, secondaryLabel);
    const content = html("div", "ag-content");
    const definitionBlock = html("section", "ag-definition");
    definitionBlock.append(original["focus-description"]);
    const measurements = html("dl", "ag-measurements");
    const measurementValues = {};
    for (const [key, label] of [
        ["from", "Desde"],
        ["to", "Hasta"],
        ["plane", "Se mide en"],
        ["positive", "Signo positivo"]
      ]) {
      const item = html("div", "ag-measurement");
      const value = html("dd");
      item.append(html("dt", "", label), value);
      measurementValues[key] = value;
      measurements.append(item);
    }
    const formulaCard = html("section", "ag-formula-card");
    const symbolName = html("p", "ag-symbol-name");
    const notationKey = html("p", "ag-notation-key");
    const angleMeaning = html("p", "ag-angle-meaning", "∠ significa «ángulo orientado desde la primera dirección hasta la segunda». El signo positivo se describe arriba.");
    formulaCard.append(symbolName, original["focus-formula"], notationKey, angleMeaning);
    const confusion = html("section", "ag-confusion");
    const confusionTitle = html("h3");
    const confusionText = html("p");
    confusion.append(html("span", "ag-section-label", "No lo confundas"), confusionTitle, confusionText);
    const singularity = html("p", "ag-singularity");
    singularity.setAttribute("role", "status");
    singularity.hidden = true;
    const technical = html("details", "ag-technical");
    const technicalBody = html("div", "ag-technical-formula");
    const technicalLegend = html("p", "ag-technical-legend");
    const technicalNote = html("p", "ag-technical-note");
    technical.append(html("summary", "", "Fórmula en componentes · opcional"), technicalBody, technicalLegend, technicalNote);
    const equivalences = html("details", "ag-equivalences");
    const secondaryStatus = html("p", "ag-secondary-status");
    const auxiliaryKey = html("p", "ag-auxiliary-key", "Si aparecen abreviaturas en estas construcciones, «proy» significa proyección: la sombra de una flecha sobre un plano. ℓ es la línea común del plano transversal y el horizontal; p es la dirección de la velocidad proyectada en el plano x–z del cuerpo. z₀ es la dirección perpendicular a esa referencia horizontal dentro del plano transversal, elegida hacia abajo antes del balance: puede estar inclinada respecto a la vertical. Los subíndices indican el sistema de ejes.");
    equivalences.append(html("summary", "", "Por qué otro arco mide lo mismo"), secondaryStatus, auxiliaryKey, original["angle-occurrences"], original["projection-note"], html("h3", "", "Coincidencias en esta posición"), original["angle-coincidences"]);
    const glossary = html("details", "ag-glossary");
    const glossaryGrid = html("dl", "ag-glossary-grid");
    for (const [term, meaning] of [
        ["x, y, z", "Son los tres ejes de cada sistema. El subíndice dice a qué sistema pertenecen."],
        ["b · cuerpo", "x al morro; y al ala derecha; z hacia la parte inferior del avión. Estos ejes giran con él."],
        ["w · viento", "x sigue la velocidad del avión respecto al aire; y y z completan su sistema perpendicular."],
        ["h · horizonte", "x al norte; y al este; z hacia abajo. Su plano x–y es horizontal."],
        ["e · tierra", "Referencia ligada a la Tierra. En la aproximación local del programa se toma paralela al horizonte."],
        ["I · inercial", "Referencia fija en el espacio, representada en un instante; no gira con el avión."],
        ["Proyección", "La sombra de una flecha sobre un plano: quitamos la parte perpendicular a ese plano."],
        ["Intersección", "La línea que pertenece a dos planos a la vez: el lugar donde se cortan."]
      ]) {
      const entry = html("div");
      entry.append(html("dt", "", term), html("dd", "", meaning));
      glossaryGrid.append(entry);
    }
    glossary.append(html("summary", "", "Cómo leer los ejes y sus subíndices"), glossaryGrid);
    content.append(definitionBlock, measurements, formulaCard, confusion, singularity, technical, equivalences, glossary);
    panel.replaceChildren(header, selectionHelp, nav, visibleSection, tools, content);
    nodes = {
      panel,
      family,
      shortcutButtons,
      showAll,
      hideAll,
      visibleCount,
      visibleEmpty,
      legendEntries,
      isolate,
      secondary,
      measurements,
      measurementValues,
      formulaCard,
      symbolName,
      notationKey,
      confusionTitle,
      confusionText,
      technical,
      technicalBody,
      technicalLegend,
      technicalNote,
      equivalences,
      secondaryStatus,
      singularity,
      original
    };
    if (lastState) update(lastState);
  }

  function update(state) {
    lastState = state;
    if (!nodes || !state) return;
    const key = state.focus,
      definition = definitions[key];
    const specific = Boolean(definition);
    const visible = new Set((Array.isArray(state.visibleAngles) ? state.visibleAngles : key === "all" ? angleOrder : specific ? [key] : []).filter(angle => Object.hasOwn(definitions, angle)));
    nodes.panel.dataset.angle = key || "none";
    nodes.family.dataset.family = definition?.family || key || "none";
    nodes.family.textContent = definition ? families.find(family => family[0] === definition.family)[1] : key === "all" ? "Vista conjunta" : "Vista libre";
    nodes.shortcutButtons.forEach(button => {
      const angle = button.dataset.angle,
        shown = visible.has(angle),
        data = definitions[angle];
      button.setAttribute("aria-pressed", String(shown));
      button.setAttribute("aria-label", `${shown ? "Ocultar" : "Mostrar"} ${data.symbol}: ${data.name}`);
      button.title = `${shown ? "Ocultar" : "Mostrar"} ${data.symbol} · ${data.name}`;
    });
    nodes.visibleCount.textContent = `${visible.size} de 8`;
    nodes.visibleEmpty.hidden = visible.size > 0;
    nodes.showAll.disabled = visible.size === angleOrder.length;
    nodes.hideAll.disabled = visible.size === 0;
    for (const [angle, entry] of nodes.legendEntries) {
      const data = definitions[angle],
        value = formatAngle(state.angles?.[angle]);
      entry.button.hidden = !visible.has(angle);
      entry.value.textContent = value;
      entry.button.setAttribute("aria-current", String(angle === key));
      entry.button.setAttribute("aria-label", `Explicar ${data.symbol}: ${data.name}, ${value}`);
      entry.button.title = `Leer la explicación de ${data.name}; conserva los arcos visibles`;
    }
    nodes.isolate.disabled = !specific;
    nodes.secondary.disabled = visible.size === 0;
    nodes.secondary.checked = Boolean(state.equivalentArcs);
    nodes.measurements.hidden = !specific;
    nodes.formulaCard.hidden = !specific;
    nodes.technical.hidden = !specific;
    nodes.equivalences.hidden = !specific;
    nodes.singularity.hidden = !specific || !state.singular;
    nodes.singularity.textContent = state.singular ? "Cerca de la vertical, la guiñada y el balance dejan de tener una referencia horizontal única. La orientación del avión sigue siendo válida; algunas medidas necesitan esta precaución." : "";
    if (!specific) {
      nodes.original["focus-title"].textContent = key === "all" ? "Los ocho ángulos" : "Explora los ejes";
      nodes.original["focus-value"].textContent = key === "all" ? "8 ángulos" : "Vista libre";
      nodes.original["focus-description"].textContent = key === "all" ? "Tres ángulos sitúan el cuerpo respecto al horizonte; otros tres sitúan los ejes viento respecto al horizonte; ataque y resbalamiento relacionan cuerpo y viento. Pulsa «Explicar» en la leyenda para entender una medida sin cambiar los arcos visibles." : "Puedes girar la vista y observar los sistemas de ejes. Muestra los ángulos que quieras combinar y pulsa «Explicar» en su leyenda para conocer sus referencias y su signo.";
      nodes.original["focus-formula"].replaceChildren();
      nodes.symbolName.textContent = "";
      nodes.notationKey.textContent = "";
      nodes.technicalBody.replaceChildren();
      nodes.technicalLegend.textContent = "";
      nodes.technicalNote.textContent = "";
      Object.values(nodes.measurementValues).forEach(value => value.textContent = "");
      nodes.confusionTitle.textContent = "Ocho medidas, cinco datos independientes";
      nodes.confusionText.textContent = "Puedes fijar tres ángulos del cuerpo y ataque/resbalamiento, o tres del viento y ataque/resbalamiento. Los otros tres se calculan a partir de ellos.";
      return;
    }
    nodes.original["focus-title"].textContent = `${definition.symbol} · ${definition.name}`;
    if (Number.isFinite(state.angles?.[key])) nodes.original["focus-value"].textContent = state.angles[key].toLocaleString("es-ES", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + "°";
    nodes.original["focus-description"].textContent = definition.description;
    for (const [name, value] of Object.entries(nodes.measurementValues)) value.textContent = definition[name];
    nodes.original["focus-formula"].replaceChildren(mainFormula(key, definition));
    nodes.symbolName.textContent = `${definition.symbol} se lee ${symbolNames[key]}`;
    nodes.notationKey.textContent = notation[key];
    nodes.confusionTitle.textContent = definition.confusionTitle;
    nodes.confusionText.textContent = definition.confusion;
    nodes.technicalBody.replaceChildren(technicalFormula(key, definition));
    nodes.technicalLegend.textContent = "En estas fórmulas, · es el producto escalar: obtiene la componente de una flecha en la dirección de un eje unitario; entre dos ejes unitarios equivale al coseno de su ángulo. Un eje unitario se representa con una flecha de longitud 1. En otras fórmulas, el punto entre números puede ser multiplicación. atan2 obtiene un ángulo con signo y cuadrante; arcsen es la función inversa del seno. La flecha V es la velocidad respecto al aire; ‖V‖ es su rapidez. Aquí b significa cuerpo, w viento y h horizonte. Las fórmulas dan radianes; el visor muestra grados.";
    nodes.technicalNote.textContent = definition.technicalNote;
    nodes.secondaryStatus.textContent = state.equivalentArcs ? "El visor muestra las dos construcciones. Usan direcciones perpendiculares y representan el mismo ángulo orientado." : "El visor muestra solo la primera construcción. Puedes activar «Mostrar segundo arco» para comparar dos formas de medir el mismo ángulo.";
  }
  window.flightAngleStudy = {
    init: initialize,
    update,
    math
  };
})();
window.flightAngleStudy.init({
  onFocus: key => window.FlightAnglesGeometry.setFocus(key),
  onToggle: key => window.FlightAnglesGeometry.toggleVisibleAngle(key),
  onIsolate: () => window.FlightAnglesGeometry.isolateAngle(),
  onSecondary: enabled => window.FlightAnglesGeometry.setEquivalentArcs(enabled)
});
window.flightAngleStudy.update(window.FlightAnglesGeometry.getState());
