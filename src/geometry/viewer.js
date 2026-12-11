// ASTROVIEW-KEEP: viewer-scene-api
var Fe = i => document.querySelector(i),
  ph = i => [...document.querySelectorAll(i)],
  en = {
    psi: {
      s: "\u03C8",
      name: "Gui\xF1ada del avi\xF3n",
      group: "body",
      min: -180,
      max: 180,
      desc: "Entre x del horizonte y la proyecci\xF3n horizontal de x del cuerpo. Se mide en el plano horizontal.",
      formula: "\u03C8: direcci\xF3n horizontal del morro; no incluye su elevaci\xF3n."
    },
    theta: {
      s: "\u03B8",
      name: "Asiento del avi\xF3n",
      group: "body",
      min: -89.9,
      max: 89.9,
      desc: "Entre el eje longitudinal del avi\xF3n y su proyecci\xF3n sobre el plano horizontal. Positivo con el morro hacia arriba.",
      formula: "\u03B8 = \u03B1 + \u03B3 solo en movimiento sim\xE9trico en un plano vertical, con alas a nivel."
    },
    phi: {
      s: "\u03C6",
      name: "Balance del avi\xF3n",
      group: "body",
      min: -180,
      max: 180,
      desc: "Entre y del cuerpo y la intersecci\xF3n del plano transversal yb\u2013zb con el horizontal. El arco est\xE1 en el plano perpendicular al fuselaje.",
      formula: "\u2113 = plano(yb, zb) \u2229 plano horizontal. \u03C6 se mide entre \u2113 e yb."
    },
    chi: {
      s: "\u03C7",
      name: "Gui\xF1ada de velocidad",
      group: "wind",
      min: -180,
      max: 180,
      desc: "Entre x del horizonte y la proyecci\xF3n horizontal de la velocidad aerodin\xE1mica. Sigue la direcci\xF3n de avance por el aire.",
      formula: "\u03C7 describe el azimut de V, mientras que \u03C8 describe el del morro."
    },
    gamma: {
      s: "\u03B3",
      name: "Asiento de velocidad",
      group: "wind",
      min: -89.9,
      max: 89.9,
      desc: "Entre la velocidad aerodin\xE1mica y el plano horizontal. Positivo cuando Vaire apunta hacia arriba; la subida respecto al suelo tambi\xE9n depende del viento vertical.",
      formula: "Componente vertical de Vaire = V sen \u03B3. h\u0307 = V sen \u03B3 + Vviento,h. xw sigue la direcci\xF3n de Vaire."
    },
    mu: {
      s: "\u03BC",
      name: "Balance de velocidad",
      group: "wind",
      min: -180,
      max: 180,
      desc: "Entre yw y la intersecci\xF3n del plano yw\u2013zw con el horizontal. Se mide girando alrededor de la direcci\xF3n de la velocidad xw.",
      formula: "\u03BC y \u03C6 pertenecen a marcos distintos; en general no coinciden."
    },
    alpha: {
      s: "\u03B1",
      name: "\xC1ngulo de ataque",
      group: "relative",
      min: -89,
      max: 89,
      desc: "Entre xb y la proyecci\xF3n de la velocidad sobre el plano de simetr\xEDa xb\u2013zb. No es, en general, el \xE1ngulo total entre xb y xw.",
      formula: "\u03B1 = atan2(w, u). Si \u03B2 = 0, xw est\xE1 en el plano de simetr\xEDa."
    },
    beta: {
      s: "\u03B2",
      name: "Resbalamiento",
      group: "relative",
      min: -89,
      max: 89,
      desc: "Entre la velocidad y su proyecci\xF3n en el plano de simetr\xEDa. Positivo cuando la velocidad tiene componente hacia el ala derecha.",
      formula: "\u03B2 = arcsen(v / V). \u03B2 = 0 implica que V est\xE1 en el plano xb\u2013zb."
    }
  },
  Jr = [
    ["axes", "h", "Horizonte local \xB7 Fh", "#71849a", !0],
    ["axes", "b", "Cuerpo \xB7 Fb", "#c48821", !0],
    ["axes", "w", "Viento \xB7 Fw", "#168eac", !1],
    ["axes", "e", "Tierra \xB7 Fe", "#2a9686", !1],
    ["axes", "i", "Inercial \xB7 FI", "#8866bb", !1],
    ["planes", "horizontal", "Plano horizontal", "#71849a", !0],
    ["planes", "symmetry", "Simetr\xEDa \xB7 xb\u2013zb", "#7965a8", !1],
    ["planes", "transverse", "Transversal \xB7 yb\u2013zb", "#b397ca", !0],
    ["planes", "bodywing", "Plano xb\u2013yb", "#c5a558", !1],
    ["planes", "windsymmetry", "Plano xw\u2013zw", "#59b7c9", !1],
    ["planes", "windtransverse", "Plano yw\u2013zw", "#6cbdc5", !1],
    ["planes", "trajectory", "Vertical de la velocidad", "#87a787", !1],
    ["extras", "aircraft", "Avi\xF3n 3D", "#8192a4", !0],
    ["extras", "velocity", "Vector velocidad \xB7 V", "#168eac", !0],
    ["extras", "turnNormal", "Normal horizontal de trayectoria", "#dc4873", !1],
    ["extras", "projection", "Proyecci\xF3n horizontal de yb", "#db7d14", !0],
    ["extras", "intersection", "Intersecci\xF3n del plano transversal", "#1a9a6d", !0],
    ["extras", "labels", "Etiquetas de ejes y vectores", "#71849a", !0]
  ],
  pe = {
    aircraftId: "",
    mode: "body",
    angles: {
      psi: 15,
      theta: 45,
      phi: 40,
      chi: 0,
      gamma: 0,
      mu: 0,
      alpha: 8,
      beta: 0
    },
    reference: "h",
    focus: "phi",
    opacity: .12,
    latitude: 40,
    longitude: 0,
    flags: Object.fromEntries(Jr.map(i => [i[1], i[4]])),
    rotate: !1,
    equivalentArcs: !1,
    visibleAngles: ["phi"]
  };
try {
  let i = JSON.parse(localStorage.getItem("astroview-scene-v1"));
  i && Ud(i, !1)
} catch {}
var St, zt, os, un, In, Qt, Dn, xn, ir = {},
  li = {},
  sr;
var nr = null,
  cs = !0,
  Ld, fh = Fe("#stage"),
  ls = {
    h: "#71849a",
    b: "#c48821",
    w: "#168eac",
    e: "#2a9686",
    i: "#8866bb",
    arc: "#7653ad",
    projection: "#db7d14",
    intersection: "#149168"
  },
  Gx = [0, 1, 0, 0, 0, -1, -1, 0, 0],
  Gn = i => new D(...i),
  Oo = i => new ht().set(i[0], i[1], i[2], 0, i[3], i[4], i[5], 0, i[6], i[7], i[8], 0, 0, 0, 0, 1),
  Oi = i => (Math.abs(i) < .05 ? 0 : i).toLocaleString("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }) + "\xB0";

function hs(i) {
  Fe("#toast").textContent = i, Fe("#toast").classList.add("visible"), clearTimeout(Ld), Ld = setTimeout(() => Fe("#toast").classList.remove("visible"), 3e3)
}

function Wx() {
  try {
    localStorage.setItem("astroview-scene-v1", JSON.stringify(_h()))
  } catch {}
}

function _h() {
  return {
    version: 1,
    aircraftId: pe.aircraftId,
    mode: pe.mode,
    angles: pe.angles,
    reference: pe.reference,
    focus: pe.focus,
    opacity: pe.opacity,
    latitude: pe.latitude,
    longitude: pe.longitude,
    flags: pe.flags,
    equivalentArcs: !!pe.equivalentArcs,
    visibleAngles: getVisibleAngles()
  }
}

function Ud(i, e = !0) {
  if (!i || !i.angles) throw Error("Archivo de escena no reconocido.");
  pe.aircraftId = ai(i.aircraftId) === "plane" ? "" : i.aircraftId, (i.mode === "body" || i.mode === "wind") && (pe.mode = i.mode);
  for (let [t, n] of Object.entries(en)) Number.isFinite(i.angles[t]) && (pe.angles[t] = t === "alpha" ? mn(i.angles[t], -180, 180) : ["theta", "gamma", "beta"].includes(t) ? mn(i.angles[t], -90, 90) : mn(i.angles[t], n.min, n.max));
  ["h", "b", "w", "e", "i"].includes(i.reference) && (pe.reference = i.reference), [...Object.keys(en), "none", "all"].includes(i.focus) && (pe.focus = i.focus), Number.isFinite(i.opacity) && (pe.opacity = mn(i.opacity, .02, .4));
  for (let t of ["latitude", "longitude"]) Number.isFinite(i[t]) && (pe[t] = mn(i[t], t === "latitude" ? -90 : -180, t === "latitude" ? 90 : 180));
  if (typeof i.equivalentArcs === "boolean") pe.equivalentArcs = i.equivalentArcs;
  pe.visibleAngles = Array.isArray(i.visibleAngles) ? [...new Set(i.visibleAngles.filter(key => Object.hasOwn(en, key)))] : pe.focus === "all" ? Object.keys(en) : Object.hasOwn(en, pe.focus) ? [pe.focus] : [];
  if (!pe.visibleAngles.length) pe.focus = "none";
  else if (pe.focus !== "all" && !pe.visibleAngles.includes(pe.focus)) pe.focus = pe.visibleAngles.at(-1);
  if (i.flags)
    for (let t of Jr) typeof i.flags[t[1]] == "boolean" && (pe.flags[t[1]] = i.flags[t[1]]);
  e && hs("Escena cargada.")
}

function Xx() {
  Fe("#angle-controls").innerHTML = ["body", "wind", "relative"].map(i => `<div class="angle-group" data-group="${i}"><div class="group-header"><strong>${{body:"Cuerpo \u2192 horizonte",wind:"Viento \u2192 horizonte",relative:"Cuerpo \u2194 viento"}[i]}</strong><span id="tag-${i}"></span></div>${Object.entries(en).filter(([,e])=>e.group===i).map(([e,t])=>`<div class="angle-control" id="row-${e}"><label class="angle-label" for="range-${e}"><span><span class="angle-symbol">${t.s}</span>${t.name.replace(" del avi\xF3n","").replace("\xC1ngulo de ","")}</span><span class="number-wrap"><input aria-label="${t.name} en grados" id="num-${e}" type="number" min="${t.min}" max="${t.max}" step="0.1"><span>\xB0</span></span></label><input aria-label="Ajustar ${t.name}" type="range" min="${t.min}" max="${t.max}" step="0.1" id="range-${e}"></div>`).join("")}</div>`).join("");
  for (let i of Object.keys(en))
    for (let e of ["num", "range"]) Fe("#" + e + "-" + i).addEventListener("input", t => {
      let n = Number(t.target.value);
      Number.isFinite(n) && (pe.angles[i] = mn(n, en[i].min, en[i].max), Yt())
    });
  Fe("#visibility-controls").innerHTML = ["axes", "planes", "extras"].map(i => `<div class="check-heading">${{axes:"Sistemas de ejes",planes:"Planos",extras:"Construcciones"}[i]}</div>${Jr.filter(e=>e[0]===i).map(e=>`<label class="check-row"><input type="checkbox" id="flag-${e[1]}"><span class="check-dot" style="background:${e[3]}"></span>${e[2]}</label>`).join("")}`).join("");
  for (let i of Jr) Fe("#flag-" + i[1]).addEventListener("change", e => {
    pe.flags[i[1]] = e.target.checked, Yt()
  });
  Fe("#mode-body").onclick = () => Id("body"), Fe("#mode-wind").onclick = () => Id("wind"), Fe("#reference").onchange = i => {
    pe.reference = i.target.value, Yt()
  }, Fe("#angle-focus").onchange = i => setAngleFocus(i.target.value), Fe("#plane-opacity").oninput = i => {
    pe.opacity = Number(i.target.value), Yt()
  };
  for (let i of ["latitude", "longitude"]) Fe("#" + i).oninput = e => {
    pe[i] = mn(Number(e.target.value) || 0, i === "latitude" ? -90 : -180, i === "latitude" ? 90 : 180), Yt()
  };
  ph("[data-preset]").forEach(i => i.onclick = () => Yx(i.dataset.preset)), ph("[data-camera]").forEach(i => i.onclick = () => Kr(i.dataset.camera)), Fe("#reset-camera").onclick = () => Kr("perspective"), Fe("#rotate-model").onclick = () => {
    pe.rotate = !pe.rotate, Fe("#rotate-model").setAttribute("aria-pressed", pe.rotate), Fe("#mouse-hint").textContent = pe.rotate ? "Arrastra para girar el avi\xF3n \xB7 Rueda para acercar" : "Arrastra para orbitar \xB7 Rueda para acercar \xB7 Bot\xF3n derecho para desplazar", hs(pe.rotate ? "Giro del avi\xF3n activo. \u03B1 y \u03B2 se conservan." : "Arrastre de c\xE1mara activo.")
  }, Fe("#save-scene").onclick = () => qx("astroview-escena.json", JSON.stringify(_h(), null, 2), "application/json"), Fe("#load-scene").onclick = () => Fe("#scene-file").click(), Fe("#scene-file").onchange = async i => {
    try {
      let e = i.target.files[0];
      if (!e) return;
      Ud(JSON.parse(await e.text())), Yt()
    } catch (e) {
      hs(e.message)
    }
    i.target.value = ""
  }, Fe("#capture").onclick = () => {
    zt.render(os, un), zt.domElement.toBlob(i => {
      if (!i) {
        hs("No se pudo generar la captura.");
        return
      }
      let e = URL.createObjectURL(i),
        t = document.createElement("a");
      t.href = e, t.download = "astroview.png", t.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3), hs("Captura guardada.")
    }, "image/png")
  }
}

function qx(name, text, mime) {
  saveAstroviewBlob(name, mime, new Blob([text], {
    type: mime
  }))
}

function Id(i) {
  pe.mode = i, pe.angles = {
    ...St.angles
  }, Yt()
}

function Yx(i) {
  let t = {
    balance: [15, 45, 40, 8, 0, "phi"],
    level: [0, 0, 0, 0, 0, "phi"],
    climb: [0, 18, 0, 6, 0, "theta"],
    turn: [20, 9, 35, 6, 0, "mu"],
    slip: [0, 12, 25, 10, 18, "beta"],
    inverted: [0, 0, 180, 0, 0, "phi"]
  } [i];
  pe.mode = "body", Object.assign(pe.angles, {
    psi: t[0],
    theta: t[1],
    phi: t[2],
    alpha: t[3],
    beta: t[4]
  }), pe.focus = t[5], pe.visibleAngles = [pe.focus], pe.flags.b = !0, pe.flags.h = !0, pe.flags.w = ["turn", "slip", "climb"].includes(i), pe.flags.transverse = i === "balance", pe.flags.symmetry = ["slip", "climb"].includes(i), pe.flags.projection = i === "balance", pe.flags.intersection = i === "balance", Yt(), Kr("perspective"), hs("Escena: " + Fe(`[data-preset="${i}"]`).textContent)
}
var Dd = new Map;

function jx(i, e = "#344c65", t = .62, n = !0) {
  let key = i + "|" + e,
    texture = n ? Dd.get(key) : null;
  if (!texture) {
    let canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d");
    let axis = /^([xyz])_([hbweiI])$/.exec(i);
    ctx.font = "500 58px Segoe UI, Arial";
    canvas.width = Math.max(256, Math.ceil(ctx.measureText(axis ? axis[1] + axis[2] : i).width + 40));
    canvas.height = 128;
    ctx = canvas.getContext("2d");
    ctx.font = "500 58px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(245,249,255,.97)";
    ctx.lineWidth = 9;
    ctx.lineJoin = "round";
    ctx.fillStyle = e;
    if (axis) {
      ctx.font = "italic 64px Cambria Math, Cambria, serif";
      ctx.strokeText(axis[1], canvas.width / 2 - 10, 61);
      ctx.fillText(axis[1], canvas.width / 2 - 10, 61);
      ctx.font = "400 38px Cambria Math, Cambria, serif";
      ctx.strokeText(axis[2], canvas.width / 2 + 24, 83);
      ctx.fillText(axis[2], canvas.width / 2 + 24, 83);
    } else {
      ctx.strokeText(i, canvas.width / 2, 66);
      ctx.fillText(i, canvas.width / 2, 66)
    }
    texture = new io(canvas);
    texture.colorSpace = Ct;
    if (n) Dd.set(key, texture);
  }
  let material = new wr({
    map: texture,
    depthTest: !1,
    transparent: !0,
    toneMapped: !1
  });
  let sprite = new eo(material);
  sprite.scale.set(t * texture.image.width / 128, t, 1);
  sprite.userData.isLabel = !0;
  sprite.userData.ownedTexture = !n;
  sprite.renderOrder = 20;
  return sprite;
}

function mh(i, e, t, n, s = .62, r = !0) {
  let a = jx(e, n, s, r);
  return a.position.copy(Gn(t)), a.visible = pe.flags.labels, i.add(a), a
}

function $r(i, e, t, n, s = [0, 0, 0], r = .25) {
  let a = Pn(e, it(s, -1)),
    o = new Ri(Gn(Ur(a)), Gn(s), qt(a), t, r, r * .45);
  return o.line.material.toneMapped = !1, o.cone.material.toneMapped = !1, i.add(o), n && mh(i, n, Pn(e, it(Ur(a), .32)), t), o
}

function Fo(i, e, t, n = !1, s = 1) {
  let r = new gt().setFromPoints(e.map(Gn)),
    a = n ? new qs({
      color: t,
      dashSize: .12,
      gapSize: .07,
      transparent: s < 1,
      opacity: s
    }) : new cn({
      color: t,
      transparent: s < 1,
      opacity: s
    }),
    o = new Vn(r, a);
  return n && o.computeLineDistances(), i.add(o), o
}

function $x(i, e) {
  let t = new Ft,
    n = {
      h: "h",
      b: "b",
      w: "w",
      e: "e",
      i: "I"
    } [i];
  for (let s = 0; s < 3; s++) {
    let r = [0, 0, 0];
    r[s] = e, $r(t, r, ls[i], ["x", "y", "z"][s] + "_" + n, [0, 0, 0], .2)
  }
  return Qt.add(t), t
}

function Zx(i) {
  let e = new Ft,
    t = new dt(new Ei(9, 9), new Xt({
      color: i,
      transparent: !0,
      opacity: pe.opacity,
      side: an,
      depthWrite: !1
    }));
  e.add(t);
  let n = new Xs(new po(t.geometry), new cn({
    color: i,
    transparent: !0,
    opacity: .35
  }));
  return e.add(n), Qt.add(e), e
}

function as(i, e, t) {
  let n = new D().crossVectors(Gn(e), Gn(t));
  i.matrixAutoUpdate = !1, i.matrix.copy(new ht().makeBasis(Gn(e), Gn(t), n))
}

function Jx(i) {
  for (let e of [...i.children]) e.traverse(t => {
    if (t.geometry?.dispose(), t.userData.ownedTexture && t.material?.map?.dispose(), t.material)
      for (let n of Array.isArray(t.material) ? t.material : [t.material]) n.dispose()
  }), i.remove(e)
}

var labRequested = true, labFrameLoop = null;
function setLabActive(active) {
  labRequested = Boolean(active);
  labFrameLoop?.setActive(labRequested && !document.hidden);
  fh.dataset.rendering = String(Boolean(labFrameLoop && labRequested && !document.hidden));
  if (labRequested) cs = true;
}

function Kx() {
  zt = new wi({
    canvas: Fe("#viewport"),
    antialias: !0,
    alpha: !1,
    preserveDrawingBuffer: !0
  }), zt.setPixelRatio(Math.min(window.devicePixelRatio, 2)), zt.setClearColor(15397110), zt.outputColorSpace = Ct, zt.toneMapping = ss, zt.toneMappingExposure = 1.25, os = new Ti, os.add(new Ci(15201535, 7832466, 2.5));
  let i = new Hn(16777215, 3);
  i.position.set(5, 9, 8), os.add(i);
  let e = new Hn(13099263, 1.7);
  e.position.set(-8, 2, -6), os.add(e), un = new Pt(38, 1, .05, 150), In = new Pi(un, zt.domElement), In.enableDamping = !0, In.dampingFactor = .09, In.minDistance = 5, In.maxDistance = 32, In.addEventListener("change", () => cs = !0), Qt = new Ft, Qt.matrixAutoUpdate = !1, os.add(Qt), Dn = er(pe.aircraftId), Dn.matrixAutoUpdate = !1, Qt.add(Dn);
  for (let a of ["h", "e", "i", "b", "w"]) ir[a] = $x(a, {
    h: 4.55,
    e: 5,
    i: 5.35,
    b: 4.1,
    w: 4.8
  } [a]);
  for (let [a, o] of [
      ["horizontal", "#839bb1"],
      ["symmetry", "#9276b2"],
      ["transverse", "#ac8abf"],
      ["bodywing", "#caa75a"],
      ["windsymmetry", "#65b4c9"],
      ["windtransverse", "#54b3b6"],
      ["trajectory", "#7fa38d"]
    ]) li[a] = Zx(o);
  sr = new js(12, 24, 8887989, 11780817), sr.rotation.x = Math.PI / 2, sr.material.transparent = !0, sr.material.opacity = .28, Qt.add(sr), xn = new Ft, Qt.add(xn);
  let t = new dt(new Zt(.065, 12, 8), new Xt({
    color: 2636368
  }));
  Qt.add(t);
  let n = () => {
    let a = fh.clientWidth,
      o = fh.clientHeight;
    !a || !o || (zt.setSize(a, o, !1), un.aspect = a / o, un.zoom = Math.min(1, un.aspect / 1.25), un.updateProjectionMatrix(), cs = !0)
  };
  new ResizeObserver(n).observe(fh), n(), Kr("perspective"), zt.domElement.addEventListener("pointerdown", a => {
    !pe.rotate || a.button !== 0 || (In.enabled = !1, nr = {
      x: a.clientX,
      y: a.clientY
    }, zt.domElement.setPointerCapture(a.pointerId))
  }, !0), zt.domElement.addEventListener("pointermove", a => {
    if (!nr) return;
    let o = a.clientX - nr.x,
      l = a.clientY - nr.y;
    if (nr = {
        x: a.clientX,
        y: a.clientY
      }, !o && !l) return;
    let c = un.quaternion,
      h = new D(0, 1, 0).applyQuaternion(c),
      u = new D(1, 0, 0).applyQuaternion(c),
      p = new Wt().setFromAxisAngle(h, o * .006).multiply(new Wt().setFromAxisAngle(u, l * .006)),
      f = new Wt().setFromRotationMatrix(Qt.matrix.clone().multiply(Oo(St.body)));
    f.premultiply(p);
    let g = Qt.matrix.clone().invert().multiply(new ht().makeRotationFromQuaternion(f)),
      _ = Ii([g.elements[0], g.elements[4], g.elements[8], g.elements[1], g.elements[5], g.elements[9], g.elements[2], g.elements[6], g.elements[10]]);
    pe.mode = "body", Object.assign(pe.angles, {
      psi: _.yaw,
      theta: _.pitch,
      phi: _.roll
    }), Yt()
  }, !0);
  let s = () => {
    nr = null, In.enabled = !0
  };
  zt.domElement.addEventListener("pointerup", s, !0), zt.domElement.addEventListener("pointercancel", s, !0), Fe("#loading").hidden = !0;

  labFrameLoop = globalThis.AstroviewFrameLoop.create(() => {
    In.update();
    if (cs) { zt.render(os, un); cs = false; }
  });
  setLabActive(labRequested);
}

function Kr(i) {
  if (!un) return;
  let e = {
    perspective: [10, 7, 11],
    front: [0, 1.2, -15],
    side: [15, .7, 0],
    top: [0, 16, .02]
  };
  un.up.set(0, 1, 0), i === "top" && un.up.set(0, 0, -1), un.position.set(...e[i]), In.target.set(0, 0, 0), In.update(), cs = !0, ph("[data-camera]").forEach(t => t.classList.toggle("active", t.dataset.camera === i))
}

function Qx(i, e, t, n, s, r, a = "") {
  let o = {
    psi: "#9a6417",
    theta: "#ce7124",
    phi: "#b84432",
    chi: "#126d9c",
    gamma: "#0b887e",
    mu: "#4f66b3",
    alpha: "#8152a3",
    beta: "#b64480"
  } [e];
  if (Math.abs(s) < .001) {
    mh(i, en[e].s + " 0\xB0" + (a ? " \xB7 " + a : ""), it(t, r + .35), o, .66, !1);
    return
  }
  let l = Ue(s),
    c = Math.max(16, Math.ceil(Math.abs(s) / 2)),
    h = Array.from({
      length: c
    }, (g, _) => {
      let m = l * _ / (c - 1);
      return it(Pn(it(t, Math.cos(m)), it(n, Math.sin(m))), r)
    }),
    u = new Ar(h.map(Gn)),
    p = new dt(new mo(u, h.length, .032, 5, !1), new Xt({
      color: o,
      depthTest: !1,
      toneMapped: !1
    }));
  p.renderOrder = 10, i.add(p);
  if (Math.abs(s) > 3) {
    let tangent = it(Pn(it(t, -Math.sin(l)), it(n, Math.cos(l))), Math.sign(s));
    let tip = h.at(-1),
      origin = Pn(tip, it(tangent, -.22));
    let arrow = new Ri(Gn(tangent), Gn(origin), .22, o, .18, .11);
    arrow.line.material.depthTest = !1;
    arrow.cone.material.depthTest = !1;
    arrow.line.material.toneMapped = !1;
    arrow.cone.material.toneMapped = !1;
    arrow.renderOrder = 12;
    i.add(arrow);
  }
  Fo(i, [
    [0, 0, 0], it(t, r)
  ], o, !1, .5), Fo(i, [
    [0, 0, 0], h.at(-1)
  ], o, !1, .5);
  let f = it(Pn(it(t, Math.cos(l / 2)), it(n, Math.sin(l / 2))), r + .32);
  mh(i, en[e].s + " " + Oi(s) + (a ? " \xB7 " + a : ""), f, o, .66, !1)
}

function getVisibleAngles() {
  let keys = Array.isArray(pe.visibleAngles) ? pe.visibleAngles : pe.focus === "all" ? Object.keys(en) : [pe.focus];
  return [...new Set(keys.filter(key => Object.hasOwn(en, key)))];
}

function enableAngleReferences(key) {
  let family = en[key].group;
  pe.flags.h = !0;
  pe.flags.horizontal = !0;
  pe.flags.labels = !0;
  if (family !== "wind") pe.flags.b = !0;
  if (family !== "body") {
    pe.flags.w = !0;
    pe.flags.velocity = !0
  }
}

function setAngleFocus(key) {
  if (key === "all") {
    pe.visibleAngles = Object.keys(en);
    pe.focus = "all";
    pe.visibleAngles.forEach(enableAngleReferences);
  } else if (key === "none") {
    pe.visibleAngles = [];
    pe.focus = "none";
  } else if (Object.hasOwn(en, key)) {
    pe.visibleAngles = [...new Set([...getVisibleAngles(), key])];
    pe.focus = key;
    enableAngleReferences(key);
  } else return;
  Yt();
}

function toggleVisibleAngle(key) {
  if (!Object.hasOwn(en, key)) return;
  let keys = getVisibleAngles();
  if (keys.includes(key)) {
    pe.visibleAngles = keys.filter(value => value !== key);
    if (pe.focus === key || pe.focus === "all") pe.focus = pe.visibleAngles.at(-1) || "none";
  } else {
    pe.visibleAngles = [...keys, key];
    pe.focus = key;
    enableAngleReferences(key);
  }
  Yt();
}

function Nd(i, e) {
  let selected = getVisibleAngles();
  let offset = selected.length > 1 ? selected.indexOf(e) * (selected.length <= 4 ? .7 : .4) : Object.keys(en).indexOf(e) * .13;
  let arcs = Xr(St, e);
  if (!pe.equivalentArcs) arcs = arcs.slice(0, 1);
  arcs.forEach((arc, index) => {
    Qx(i, e, arc.start, arc.tangent, arc.angle, 2 + offset + index * .72, "");
    if (index === 0 && (e === "alpha" || e === "beta" && !getVisibleAngles().includes("alpha"))) {
      let direction = e === "alpha" ? arc.end : arc.start;
      mh(i, "V proyectada", it(direction, 4.6), "#8851b8", .48, !1);
    }
  });
}

function ev() {
  let i = ai(pe.aircraftId);
  Dn.userData.kind !== i && (No(Dn), Qt.remove(Dn), Dn = er(i), Dn.matrixAutoUpdate = !1, Qt.add(Dn));
  let e = St.angles,
    t = St.body,
    n = St.wind,
    s = fd(pe.latitude, pe.longitude),
    r = {
      h: nh,
      e: nh,
      b: t,
      w: n,
      i: s
    };
  Qt.matrix.copy(Oo(Rn(Gx, Di(r[pe.reference])))), Dn.matrix.copy(Oo(t)), Dn.visible = pe.flags.aircraft;
  for (let f of Object.keys(ir)) ir[f].matrixAutoUpdate = !1, ir[f].matrix.copy(Oo(r[f])), ir[f].visible = pe.flags[f], ir[f].traverse(g => {
    g.userData.isLabel && (g.visible = pe.flags.labels)
  });
  let a = Nt(t, 0),
    o = Nt(t, 1),
    l = Nt(t, 2),
    c = Nt(n, 0),
    h = Nt(n, 1),
    u = Nt(n, 2);
  as(li.horizontal, [1, 0, 0], [0, 1, 0]), as(li.symmetry, a, l), as(li.transverse, o, l), as(li.bodywing, a, o), as(li.windsymmetry, c, u), as(li.windtransverse, h, u);
  let p = [Math.cos(Ue(e.chi)), Math.sin(Ue(e.chi)), 0];
  as(li.trajectory, p, [0, 0, 1]);
  for (let [f, g] of Object.entries(li)) g.visible = pe.flags[f], g.children[0].material.opacity = pe.opacity;
  if (sr.visible = pe.flags.horizontal, Jx(xn), pe.flags.velocity && $r(xn, it(c, 5.8), ls.w, "V", [0, 0, 0], .3), pe.flags.turnNormal) {
    let f = [-Math.sin(Ue(e.chi)), Math.cos(Ue(e.chi)), 0];
    $r(xn, it(f, 5), "#dc4873", "referencia horizontal", [0, 0, 0], .25)
  }
  if (pe.flags.intersection) {
    let f = [-Math.sin(Ue(e.psi)), Math.cos(Ue(e.psi)), 0];
    Fo(xn, [it(f, -4.4), it(f, 4.4)], ls.intersection), $r(xn, it(f, 3.6), ls.intersection, "referencia horizontal", [0, 0, 0], .2)
  }
  if (pe.flags.projection) {
    let f = it(o, 4.1),
      g = [f[0], f[1], 0];
    qt(g) > .01 && $r(xn, g, ls.projection, "proy. horizontal y_b", [0, 0, 0], .2), Fo(xn, [f, g], ls.projection, !0);
    let _ = new dt(new Zt(.055, 10, 8), new Xt({
      color: ls.projection
    }));
    _.position.copy(Gn(g)), xn.add(_)
  }
  getVisibleAngles().forEach(key => Nd(xn, key)), cs = !0
}

function tv() {
  Fe("#geometry-root").dataset.aircraft = pe.aircraftId, Fe("#geometry-aircraft") && (Fe("#geometry-aircraft").value = pe.aircraftId);
  for (let [n, s] of Object.entries(en)) {
    let r = s.group !== "relative" && s.group !== pe.mode;
    for (let a of ["num", "range"]) {
      let o = Fe("#" + a + "-" + n);
      document.activeElement !== o && (o.value = Math.round(St.angles[n] * 10) / 10), o.disabled = r
    }
    Fe("#row-" + n).classList.toggle("computed", r)
  }
  for (let n of ["body", "wind", "relative"]) Fe("#tag-" + n).textContent = n === "relative" || n === pe.mode ? "editable" : "calculado";
  for (let n of ["body", "wind"]) Fe("#mode-" + n).classList.toggle("active", pe.mode === n), Fe("#mode-" + n).setAttribute("aria-pressed", pe.mode === n);
  for (let n of Jr) Fe("#flag-" + n[1]).checked = pe.flags[n[1]];
  Fe("#reference").value = pe.reference, Fe("#angle-focus").value = pe.focus, Fe("#plane-opacity").value = pe.opacity, Fe("#opacity-value").textContent = Math.round(pe.opacity * 100) + " %", Fe("#latitude").value = pe.latitude, Fe("#longitude").value = pe.longitude, Fe("#singularity").hidden = !(St.singular || Math.abs(St.angles.theta) > 89 || Math.abs(St.angles.gamma) > 89);
  let i = {
    h: "HORIZONTE LOCAL",
    b: "CUERPO",
    w: "VIENTO",
    e: "TIERRA",
    i: "INERCIAL"
  };
  Fe("#reference-name").textContent = "REFERENCIA \xB7 " + i[pe.reference], Fe("#state-summary").textContent = "\u03B8 " + Oi(St.angles.theta) + "   \xB7   \u03B3 " + Oi(St.angles.gamma) + "   \xB7   \u03B1 " + Oi(St.angles.alpha), Fe("#independent-status").textContent = "5 \xE1ngulos independientes \xB7 " + (pe.mode === "body" ? "\u03C8, \u03B8, \u03C6, \u03B1, \u03B2" : "\u03C7, \u03B3, \u03BC, \u03B1, \u03B2");
  let e = en[pe.focus];
  Fe("#focus-value").textContent = e ? Oi(St.angles[pe.focus]) : "8 \xE1ngulos", Fe("#focus-title").textContent = e ? e.s + " \xB7 " + e.name : pe.focus === "all" ? "Las ocho medidas de orientaci\xF3n" : "Vista libre", Fe("#focus-description").textContent = e ? e.desc : pe.focus === "all" ? "Los arcos muestran medidas de una misma configuraci\xF3n. Para distinguir mejor una construcci\xF3n, selecciona un \xFAnico \xE1ngulo." : "Activa ejes y planos, o selecciona un \xE1ngulo para observar su construcci\xF3n geom\xE9trica.", Fe("#focus-formula").textContent = e ? e.formula : "", Fe("#angle-occurrences").replaceChildren(...(e ? Xr(St, pe.focus) : []).map(n => {
    let s = document.createElement("li");
    return s.textContent = `${e.s} = ${Oi(n.angle)}: ${n.from} \u2192 ${n.to}`, s
  })), Fe("#angle-coincidences").replaceChildren(...wd(St, pe.focus).map(n => {
    let s = document.createElement("p");
    return s.textContent = n, s
  }));
  let t = nt(Math.asin(mn(Nt(St.body, 1)[2], -1, 1)));
  Fe("#projection-note").textContent = pe.focus === "phi" && pe.flags.projection ? "Balance \u03C6 = " + Oi(St.angles.phi) + " \xB7 Inclinaci\xF3n de yb respecto a la horizontal = " + Oi(t) + ". Son medidas distintas." : "";
  window.flightAngleStudy?.update({
    ..._h(),
    angles: St.angles,
    body: St.body,
    wind: St.wind,
    singular: St.singular
  })
}

function Yt() {
  St = dd(pe.angles, pe.mode), pe.angles = {
    ...St.angles
  }, tv(), zt && ev(), Wx()
}
window.flightLab = {
  setActive: setLabActive,
  getState: () => JSON.parse(JSON.stringify({
    ..._h(),
    body: St.body,
    wind: St.wind,
    singular: St.singular
  })),
  setAngles: (i, e = pe.mode) => {
    pe.mode = e, Object.assign(pe.angles, i), Yt()
  },
  setReference: i => {
    pe.reference = i, Yt()
  },
  setFocus: setAngleFocus,
  toggleVisibleAngle,
  setEquivalentArcs: i => {
    pe.equivalentArcs = !!i;
    Yt()
  },
  isolateAngle: () => {
    let focus = pe.focus;
    if (!Object.hasOwn(en, focus)) return;
    pe.visibleAngles = [focus];
    for (let row of Jr) pe.flags[row[1]] = !1;
    Object.assign(pe.flags, {
      aircraft: !0,
      labels: !0,
      h: !0,
      horizontal: !0
    });
    let family = en[focus].group;
    pe.flags.b = family !== "wind";
    pe.flags.w = family !== "body";
    pe.flags.velocity = family !== "body";
    pe.flags.transverse = focus === "phi";
    pe.flags.intersection = focus === "phi";
    pe.flags.windtransverse = focus === "mu";
    pe.flags.turnNormal = focus === "mu";
    pe.flags.symmetry = ["alpha", "beta"].includes(focus);
    pe.reference = focus === "phi" || family === "relative" ? "b" : focus === "mu" ? "w" : "h";
    Yt();
    Kr(["psi", "chi", "beta"].includes(focus) ? "top" : ["theta", "gamma", "alpha"].includes(focus) ? "side" : "front");
    hs("Vista simplificada de " + en[focus].s + ". Puedes ajustar los ejes y planos.");
  }
};
document.addEventListener('visibilitychange', () => setLabActive(labRequested));
try {
  Xx(), Kx(), Yt()
} catch (i) {
  Fe("#loading").hidden = !1, Fe("#loading").textContent = "No se pudo iniciar el visor 3D. Comprueba que la aceleraci\xF3n gr\xE1fica est\xE9 habilitada en el navegador.", console.error(i)
}
