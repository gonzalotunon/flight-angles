(function() {
  "use strict";
  const definitions = __FLIGHT_ANGLES_ANGLE_DEFINITIONS__;
  const NS = "http://www.w3.org/1998/Math/MathML";
  const families = [
    ["body", "Body and horizon", ["psi", "theta", "phi"]],
    ["wind", "Wind and horizon", ["chi", "gamma", "mu"]],
    ["relative", "Body and wind", ["alpha", "beta"]]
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
  const shortcutNames = {
    psi: "Yaw", theta: "Pitch", phi: "Roll",
    chi: "Course", gamma: "Path angle", mu: "Bank",
    alpha: "Attack", beta: "Sideslip"
  };
  const formatAngle = value => Number.isFinite(value) ? value.toLocaleString("en-US", {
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
        to = mt("nose");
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
        to = mt("velocity");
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
        to = mt("projection");
        break;
      case "beta":
        from = mt("projection");
        to = axis("x", "w");
        break;
    }
    return block(`${definition.symbol}: signed angle from ${definition.from} to ${definition.to}`, mi(definition.symbol), mo("="), mo("∠"), mo("("), from, mo(","), to, mo(")"));
  }

  function technicalFormula(key, definition) {
    const component = (name, frame) => dot(axis(name, frame), axis("z", "h"));
    let expression;
    if (key === "psi" || key === "chi") {
      const frame = key === "psi" ? "b" : "w";
      expression = call("atan2", dot(axis("x", frame), axis("y", "h")), dot(axis("x", frame), axis("x", "h")));
    } else if (key === "theta" || key === "gamma") {
      expression = call("asin", row(mo("−"), component("x", key === "theta" ? "b" : "w")));
    } else if (key === "phi" || key === "mu") {
      const frame = key === "phi" ? "b" : "w";
      expression = call("atan2", component("y", frame), component("z", frame));
    } else if (key === "alpha") {
      expression = call("atan2", dot(vector(), axis("z", "b")), dot(vector(), axis("x", "b")));
    } else {
      expression = call("asin", m("mfrac", dot(vector(), axis("y", "b")), row(mo("‖"), vector(), mo("‖"))));
    }
    return block(`Component formula for ${definition.name}`, mi(definition.symbol), mo("="), expression);
  }
  const notation = {
    psi: "The subscript h stands for local horizon. Its x-axis points north. In this formula, “nose” means the direction of the nose viewed from above.",
    theta: "The subscript b stands for body. Its x-axis points toward the nose. “Horizontal” is the direction left after removing the vertical component of that axis.",
    phi: "The subscript b stands for body. Its y-axis points toward the right wing. “Horizontal” is the intersection of the body y–z plane and the horizontal plane, oriented as described under “From”.",
    chi: "The subscript h stands for local horizon. Its x-axis points north. Here “velocity” is the air-relative velocity viewed from above.",
    gamma: "The subscript w stands for wind. Its x-axis follows the air-relative velocity. “Horizontal” is the direction left after removing the vertical component.",
    mu: "The subscript w stands for wind. Here “horizontal” is the intersection of the wind y–z plane and the horizontal plane, oriented as described under “From”.",
    alpha: "The subscript b stands for body. Its x-axis points toward the nose. “Projection” is the direction left after removing the body y-component of the air-relative velocity.",
    beta: "The subscript w stands for wind. Its x-axis follows the air-relative velocity. “Projection” is the direction left after removing the body y-component of that velocity."
  };
  const symbolNames = {
    psi: "psi",
    theta: "theta",
    phi: "phi",
    chi: "chi",
    gamma: "gamma",
    mu: "mu",
    alpha: "alpha",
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
      h: ["Local horizon", "h"],
      b: ["Body", "b"],
      w: ["Wind", "w"],
      e: ["Earth", "e"],
      i: ["Inertial", "I"]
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
    readingHelp.append(html("strong", "", "Reading the labels"));
    const readingExample = m("math", axis("x", "b"));
    readingExample.setAttribute("aria-label", "x with subscript b");
    readingHelp.append(readingExample, html("span", "", "= body x-axis."));
    readingHelp.append(html("span", "ag-frame-key", "b: body · w: wind · h: horizon · e: Earth · I: inertial"));
    document.querySelector("#geometry-root .stage")?.after(readingHelp);
    panel.classList.add("ag-study");
    const heading = html("div", "ag-heading");
    const family = html("span", "ag-family");
    heading.append(family, original["focus-title"]);
    original["focus-value"].classList.add("ag-value");
    const header = html("div", "ag-header");
    header.append(heading, original["focus-value"]);
    const selectionHelp = html("div", "ag-selection-help");
    selectionHelp.append(html("p", "ag-multi-help", "Select angles to show them together. Select them again to hide them."));
    const selectionActions = html("div", "ag-multi-actions");
    const showAll = html("button", "ag-show-all", "Show all");
    const hideAll = html("button", "ag-hide-all", "Hide all");
    showAll.type = hideAll.type = "button";
    showAll.addEventListener("click", () => callbacks.onFocus?.("all"));
    hideAll.addEventListener("click", () => callbacks.onFocus?.("none"));
    selectionActions.append(showAll, hideAll);
    selectionHelp.append(selectionActions);
    const nav = html("nav", "ag-angle-nav");
    nav.setAttribute("aria-label", "Show or hide individual angles");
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
        button.append(html("span", "ag-shortcut-symbol", definition.symbol), html("span", "ag-shortcut-name", shortcutNames[key]));
        button.addEventListener("click", () => callbacks.onToggle?.(key));
        buttons.append(button);
        shortcutButtons.push(button);
      }
      group.append(buttons);
      nav.append(group);
    }
    const visibleSection = html("section", "ag-visible-angles");
    visibleSection.setAttribute("aria-label", "Visible angles legend");
    const visibleHeader = html("div", "ag-visible-header");
    const visibleCount = html("span", "ag-visible-count");
    visibleHeader.append(html("h3", "", "Visible angles"), visibleCount);
    const visibleList = html("div", "ag-visible-list");
    const visibleEmpty = html("p", "ag-visible-empty", "No arcs visible. Select an angle to show it.");
    const legendEntries = new Map();
    for (const key of angleOrder) {
      const definition = definitions[key];
      const button = html("button", "ag-visible-angle");
      button.type = "button";
      button.dataset.angle = key;
      button.style.setProperty("--ag-angle-color", angleColors[key]);
      const value = html("strong", "ag-visible-value");
      button.append(html("span", "ag-visible-symbol", definition.symbol), value, html("span", "ag-visible-explain", `Explain ${definition.symbol}`));
      button.addEventListener("click", () => callbacks.onFocus?.(key));
      visibleList.append(button);
      legendEntries.set(key, {
        button,
        value
      });
    }
    visibleSection.append(visibleHeader, visibleList, visibleEmpty);
    const tools = html("div", "ag-tools");
    const isolate = html("button", "ag-isolate", "Isolate this angle");
    isolate.type = "button";
    isolate.addEventListener("click", () => callbacks.onIsolate?.());
    const secondaryLabel = html("label", "ag-secondary-control");
    const secondary = html("input");
    secondary.type = "checkbox";
    secondary.checked = false;
    secondary.addEventListener("change", () => callbacks.onSecondary?.(secondary.checked));
    secondaryLabel.append(secondary, document.createTextNode("Show second arc"));
    tools.append(isolate, secondaryLabel);
    const content = html("div", "ag-content");
    const definitionBlock = html("section", "ag-definition");
    definitionBlock.append(original["focus-description"]);
    const measurements = html("dl", "ag-measurements");
    const measurementValues = {};
    for (const [key, label] of [
        ["from", "From"],
        ["to", "To"],
        ["plane", "Measured in"],
        ["positive", "Positive direction"]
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
    const angleMeaning = html("p", "ag-angle-meaning", "∠ denotes the signed angle from the first direction to the second. See the positive direction above.");
    formulaCard.append(symbolName, original["focus-formula"], notationKey, angleMeaning);
    const confusion = html("section", "ag-confusion");
    const confusionTitle = html("h3");
    const confusionText = html("p");
    confusion.append(html("span", "ag-section-label", "Common mix-up"), confusionTitle, confusionText);
    const singularity = html("p", "ag-singularity");
    singularity.setAttribute("role", "status");
    singularity.hidden = true;
    const technical = html("details", "ag-technical");
    const technicalBody = html("div", "ag-technical-formula");
    const technicalLegend = html("p", "ag-technical-legend");
    const technicalNote = html("p", "ag-technical-note");
    technical.append(html("summary", "", "Component formula"), technicalBody, technicalLegend, technicalNote);
    const equivalences = html("details", "ag-equivalences");
    const secondaryStatus = html("p", "ag-secondary-status");
    const auxiliaryKey = html("p", "ag-auxiliary-key", "“proj” means projection: the shadow of a vector on a plane. ℓ is the intersection of the transverse and horizontal planes. p is the direction of the air-relative velocity projected onto the body x–z plane. z₀ is perpendicular to ℓ in the transverse plane and points down before the roll rotation. It can be tilted away from vertical. The subscripts identify the reference frame.");
    equivalences.append(html("summary", "", "Why the second arc measures the same angle"), secondaryStatus, auxiliaryKey, original["angle-occurrences"], original["projection-note"], html("h3", "", "Coincidences in this orientation"), original["angle-coincidences"]);
    const glossary = html("details", "ag-glossary");
    const glossaryGrid = html("dl", "ag-glossary-grid");
    for (const [term, meaning] of [
        ["x, y, z", "The three axes of each frame. The subscript identifies the frame."],
        ["b · body", "x points toward the nose, y toward the right wing, and z toward the underside. These axes rotate with the aircraft."],
        ["w · wind", "x follows the air-relative velocity. y and z complete the orthogonal frame."],
        ["h · horizon", "x points north, y east, and z down. The x–y plane is horizontal."],
        ["e · Earth", "An Earth-fixed frame shown parallel to the local horizon in this approximation."],
        ["I · inertial", "A frame fixed in space, shown at a reference instant."],
        ["Projection", "The shadow of a vector on a plane. Remove the component perpendicular to the plane."],
        ["Intersection", "The line shared by both planes, where they cross."]
      ]) {
      const entry = html("div");
      entry.append(html("dt", "", term), html("dd", "", meaning));
      glossaryGrid.append(entry);
    }
    glossary.append(html("summary", "", "Reading axes and subscripts"), glossaryGrid);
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
    nodes.family.textContent = definition ? families.find(family => family[0] === definition.family)[1] : key === "all" ? "Combined view" : "Free view";
    nodes.shortcutButtons.forEach(button => {
      const angle = button.dataset.angle,
        shown = visible.has(angle),
        data = definitions[angle];
      button.setAttribute("aria-pressed", String(shown));
      button.setAttribute("aria-label", `${shown ? "Hide" : "Show"} ${data.symbol}: ${data.name}`);
      button.title = `${shown ? "Hide" : "Show"} ${data.symbol} · ${data.name}`;
    });
    nodes.visibleCount.textContent = `${visible.size} of 8`;
    nodes.visibleEmpty.hidden = visible.size > 0;
    nodes.showAll.disabled = visible.size === angleOrder.length;
    nodes.hideAll.disabled = visible.size === 0;
    for (const [angle, entry] of nodes.legendEntries) {
      const data = definitions[angle],
        value = formatAngle(state.angles?.[angle]);
      entry.button.hidden = !visible.has(angle);
      entry.value.textContent = value;
      entry.button.setAttribute("aria-current", String(angle === key));
      entry.button.setAttribute("aria-label", `Explain ${data.symbol}: ${data.name}, ${value}`);
      entry.button.title = `Read about ${data.name} while keeping the visible arcs`;
    }
    nodes.isolate.disabled = !specific;
    nodes.secondary.disabled = visible.size === 0;
    nodes.secondary.checked = Boolean(state.equivalentArcs);
    nodes.measurements.hidden = !specific;
    nodes.formulaCard.hidden = !specific;
    nodes.technical.hidden = !specific;
    nodes.equivalences.hidden = !specific;
    nodes.singularity.hidden = !specific || !state.singular;
    nodes.singularity.textContent = state.singular ? "Near vertical pitch, yaw and roll no longer have a unique horizontal reference. The 3D orientation is still valid." : "";
    if (!specific) {
      nodes.original["focus-title"].textContent = key === "all" ? "All eight angles" : "Explore the axes";
      nodes.original["focus-value"].textContent = key === "all" ? "8 angles" : "Free view";
      nodes.original["focus-description"].textContent = key === "all" ? "Three angles orient the body frame relative to the horizon, and three orient the wind frame. Angle of attack and sideslip relate the two frames. Select Explain in the legend to inspect an angle while keeping the visible arcs." : "Rotate the view to inspect the reference frames. Select the angles you want to compare and use Explain in the legend to see how each angle is measured.";
      nodes.original["focus-formula"].replaceChildren();
      nodes.symbolName.textContent = "";
      nodes.notationKey.textContent = "";
      nodes.technicalBody.replaceChildren();
      nodes.technicalLegend.textContent = "";
      nodes.technicalNote.textContent = "";
      Object.values(nodes.measurementValues).forEach(value => value.textContent = "");
      nodes.confusionTitle.textContent = "Eight angles, five independent inputs";
      nodes.confusionText.textContent = "Set the three body angles or the three wind angles along with angle of attack and sideslip. The viewer calculates the remaining three.";
      return;
    }
    nodes.original["focus-title"].textContent = `${definition.symbol} · ${definition.name}`;
    if (Number.isFinite(state.angles?.[key])) nodes.original["focus-value"].textContent = state.angles[key].toLocaleString("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + "°";
    nodes.original["focus-description"].textContent = definition.description;
    for (const [name, value] of Object.entries(nodes.measurementValues)) value.textContent = definition[name];
    nodes.original["focus-formula"].replaceChildren(mainFormula(key, definition));
    nodes.symbolName.textContent = `${definition.symbol} is called ${symbolNames[key]}`;
    nodes.notationKey.textContent = notation[key];
    nodes.confusionTitle.textContent = definition.confusionTitle;
    nodes.confusionText.textContent = definition.confusion;
    nodes.technicalBody.replaceChildren(technicalFormula(key, definition));
    nodes.technicalLegend.textContent = "The dot product · gives the component of a vector along a unit axis. Between two unit vectors it gives the cosine of their angle. atan2 gives a signed angle in the correct quadrant. asin is the inverse sine. The vector V is the air-relative velocity and ‖V‖ is its magnitude. Subscripts b, w, and h denote body, wind, and horizon. The formulas give radians and the viewer shows degrees.";
    nodes.technicalNote.textContent = definition.technicalNote;
    nodes.secondaryStatus.textContent = state.equivalentArcs ? "Both constructions are visible. They measure the same signed angle with perpendicular pairs of directions." : "Use Show second arc to compare two ways to measure the same angle.";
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
