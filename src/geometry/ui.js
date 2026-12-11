// Astroview geometry-only sidebar. No performance or trajectory UI is loaded.
function saveAstroviewBlob(name, mime, blob) {
  if (typeof window.AstroviewNative?.saveFile === "function") {
    const reader = new FileReader();
    reader.onload = () => {
      const payload = String(reader.result).split(",")[1];
      if (!payload) {
        hs("No se pudo preparar el archivo.");
        return;
      }
      window.AstroviewNative.saveFile(name, mime, payload);
    };
    reader.onerror = () => hs("No se pudo preparar el archivo.");
    reader.readAsDataURL(blob);
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initializeAstroviewGeometryUI() {
  const root = document.querySelector("#geometry-root");
  const sidebar = root.querySelector(".sidebar");
  const sections = [...sidebar.querySelectorAll(":scope > section")];
  const details = [...sidebar.querySelectorAll(":scope > details")];
  for (const detail of details) sections[2].append(detail);
  const panels = [sections[0], sections[2], sections[1]];
  const labels = ["Orientación", "Ejes y planos", "Escenas"];
  const heading = document.createElement("div");
  heading.className = "configuration-heading";
  const overline = document.createElement("span");
  overline.className = "eyebrow";
  overline.textContent = "ASTROVIEW";
  const headingText = document.createElement("strong");
  headingText.textContent = "Visor de ángulos";
  heading.append(overline, headingText);
  const navigation = document.createElement("div");
  navigation.className = "configuration-nav";
  navigation.setAttribute("role", "tablist");
  navigation.setAttribute("aria-label", "Controles del visor");
  const container = document.createElement("div");
  container.className = "configuration-panels";
  const tabs = panels.map((panel, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = `geo-config-tab-${index}`;
    tab.className = "configuration-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `geo-config-panel-${index}`);
    const number = document.createElement("span");
    number.className = "step-number";
    number.textContent = String(index + 1);
    const label = document.createElement("span");
    label.className = "step-label";
    label.textContent = labels[index];
    tab.append(number, label);
    panel.id = `geo-config-panel-${index}`;
    panel.classList.add("configuration-panel");
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    container.append(panel);
    navigation.append(tab);
    return tab;
  });

  function select(index, focus = false) {
    panels.forEach((panel, i) => panel.hidden = i !== index);
    tabs.forEach((tab, i) => {
      tab.classList.toggle("active", i === index);
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    container.scrollTop = 0;
    sidebar.dataset.step = index;
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.onclick = () => select(index);
    tab.onkeydown = event => {
      const destinations = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (Object.hasOwn(destinations, event.key)) {
        event.preventDefault();
        select(destinations[event.key], true);
      }
    };
  });
  sidebar.prepend(heading, navigation, container);
  select(0);
  const aircraftLabel = document.createElement("label");
  aircraftLabel.className = "geometry-aircraft-label";
  aircraftLabel.textContent = "Representación 3D";
  const aircraft = document.createElement("select");
  aircraft.id = "geometry-aircraft";
  aircraft.append(new Option("Avión didáctico", ""), ...astroviewAircraft.map(item => new Option(item.name, item.id)));
  aircraft.value = pe.aircraftId;
  aircraft.onchange = () => {
    pe.aircraftId = aircraft.value;
    Yt();
  };
  aircraftLabel.append(aircraft);
  sections[0].querySelector(".segmented").before(aircraftLabel);
  const focusLabel = root.querySelector(".study-selector label");
  focusLabel.classList.add("focus-selector");
  root.querySelector(".toolbar").prepend(focusLabel);
  root.querySelector(".toolbar").classList.add("geometry-toolbar");
  // WebView forwards the raw base64 payload to Android's save-file picker.
  document.getElementById("capture").onclick = () => {
    if (!zt?.domElement) {
      hs("El visor 3D todavía no está disponible.");
      return;
    }
    zt.render(os, un);
    zt.domElement.toBlob(blob => {
      if (!blob) {
        hs("No se pudo generar la captura.");
        return;
      }
      saveAstroviewBlob("astroview.png", "image/png", blob);
    }, "image/png");
  };
  // Native Android wrappers may use these methods for scene/file integration.
  Object.assign(window.flightLab, {
    setAircraft: id => {
      pe.aircraftId = ai(id) === "plane" ? "" : id;
      Yt();
    },
    exportScene: () => JSON.stringify(_h(), null, 2),
    importScene: scene => {
      Ud(typeof scene === "string" ? JSON.parse(scene) : scene);
      Yt();
    },
    capturePng: () => {
      zt.render(os, un);
      return zt.domElement.toDataURL("image/png");
    },
    resetCamera: () => Kr("perspective")
  });
}
initializeAstroviewGeometryUI();
