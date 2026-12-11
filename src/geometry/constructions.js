// ASTROVIEW-KEEP: angle-constructions
function Xr(i, e) {
  let t = i.angles,
    n = i.body,
    s = i.wind,
    r = [0, 0, -1],
    a = [0, 0, 1],
    o = (m, d) => ({
      heading: [Math.cos(Ue(m)), Math.sin(Ue(m)), 0],
      side: [-Math.sin(Ue(m)), Math.cos(Ue(m)), 0],
      z: Nt(Li(m, d, 0), 2)
    }),
    l = o(t.psi, t.theta),
    c = o(t.chi, t.gamma),
    h = Nt(n, 0),
    u = Nt(n, 1),
    p = Nt(n, 2),
    f = Pn(it(h, Math.cos(Ue(t.alpha))), it(p, Math.sin(Ue(t.alpha)))),
    g = {};
  Math.abs(t.phi) < 1e-7 && Object.assign(g, {
    "\u2113\u1D66": "\u2113\u1D66 = y\u1D66",
    "z\u1D66\u2080": "z\u1D66\u2080 = z\u1D66"
  }), Math.abs(t.mu) < 1e-7 && Object.assign(g, {
    "\u2113\u{1D4CC}": "\u2113\u{1D4CC} = y\u{1D4CC}",
    "z\u{1D4CC}\u2080": "z\u{1D4CC}\u2080 = z\u{1D4CC}"
  }), Math.abs(t.theta) < 1e-7 && (g["proy\u2095 x\u1D66"] = "proy\u2095 x\u1D66 = x\u1D66"), Math.abs(t.gamma) < 1e-7 && (g["proy\u2095 x\u{1D4CC}"] = "proy\u2095 x\u{1D4CC} = x\u{1D4CC}"), g.p = "p" + (Math.abs(t.alpha) < 1e-7 ? " = x\u1D66" : "") + (Math.abs(t.beta) < 1e-7 ? " = x\u{1D4CC}" : "");
  let _ = (m, d, S, y) => ({
    key: e,
    angle: t[e],
    start: m,
    tangent: d,
    end: Pn(it(m, Math.cos(Ue(t[e]))), it(d, Math.sin(Ue(t[e])))),
    from: g[S] || S,
    to: g[y] || y
  });
  switch (e) {
    case "psi":
      return [_([1, 0, 0], [0, 1, 0], "x\u2095", "proy\u2095 x\u1D66"), _([0, 1, 0], [-1, 0, 0], "y\u2095", "\u2113\u1D66")];
    case "chi":
      return [_([1, 0, 0], [0, 1, 0], "x\u2095", "proy\u2095 x\u{1D4CC}"), _([0, 1, 0], [-1, 0, 0], "y\u2095", "\u2113\u{1D4CC}")];
    case "theta":
      return [_(l.heading, r, "proy\u2095 x\u1D66", "x\u1D66"), _(a, l.heading, "z\u2095", "z\u1D66\u2080")];
    case "gamma":
      return [_(c.heading, r, "proy\u2095 x\u{1D4CC}", "x\u{1D4CC}"), _(a, c.heading, "z\u2095", "z\u{1D4CC}\u2080")];
    case "phi":
      return [_(l.side, l.z, "\u2113\u1D66", "y\u1D66"), _(l.z, it(l.side, -1), "z\u1D66\u2080", "z\u1D66")];
    case "mu":
      return [_(c.side, c.z, "\u2113\u{1D4CC}", "y\u{1D4CC}"), _(c.z, it(c.side, -1), "z\u{1D4CC}\u2080", "z\u{1D4CC}")];
    case "alpha":
      return [_(h, p, "x\u1D66", "p"), _(p, it(h, -1), "z\u1D66", "z\u{1D4CC}")];
    case "beta":
      return [_(f, u, "p", "x\u{1D4CC}"), _(u, it(f, -1), "y\u1D66", "y\u{1D4CC}")];
    default:
      return []
  }
}

function wd(i, e) {
  let t = (c, h) => qt(Pn(c, it(h, -1))) < 1e-7,
    n = i.body,
    s = i.wind,
    r = i.angles,
    a = [],
    o = ["x", "y", "z"].filter((c, h) => t(Nt(n, h), Nt(s, h))),
    l = uh(i, e);
  return l && a.push("En esta configuraci\xF3n coinciden las construcciones de " + {
    psi: "\u03C8",
    theta: "\u03B8",
    phi: "\u03C6",
    chi: "\u03C7",
    gamma: "\u03B3",
    mu: "\u03BC"
  } [e] + " y " + {
    psi: "\u03C8",
    theta: "\u03B8",
    phi: "\u03C6",
    chi: "\u03C7",
    gamma: "\u03B3",
    mu: "\u03BC"
  } [l] + ": sus direcciones de referencia y de llegada son las mismas."), o.length === 3 ? a.push("Los triedros cuerpo y viento coinciden: x\u1D66 = x\u{1D4CC}, y\u1D66 = y\u{1D4CC}, z\u1D66 = z\u{1D4CC}. Por ello \u03C8 = \u03C7, \u03B8 = \u03B3 y \u03C6 = \u03BC (fuera de singularidades Euler).") : o.length && a.push("Ejes coincidentes: " + o.map(c => c + "\u1D66 = " + c + "\u{1D4CC}").join("; ") + ". Los otros ejes pueden ser distintos."), Math.abs(r.beta) < 1e-7 && o.length < 3 && a.push("\u03B2 = 0: y\u1D66 = y\u{1D4CC} y los planos de simetr\xEDa coinciden; \u03B1 tambi\xE9n se mide directamente entre x\u1D66 y x\u{1D4CC}. Por s\xED sola, esta hip\xF3tesis no obliga a \u03C6 = \u03BC ni a \u03C8 = \u03C7."), ["alpha", "beta"].includes(e) && a.push("p es la direcci\xF3n de la proyecci\xF3n de V sobre el plano de simetr\xEDa x\u1D66\u2013z\u1D66. Los dos arcos representan el mismo \xE1ngulo orientado, entre direcciones perpendiculares dentro de su plano."), ["theta", "phi"].includes(e) && Math.abs(r.phi) < 1e-7 && a.push("\u03C6 = 0: z\u1D66\u2080 = z\u1D66 y \u2113\u1D66 = y\u1D66; \u03B8 tambi\xE9n aparece directamente entre z\u2095 y z\u1D66."), ["gamma", "mu"].includes(e) && Math.abs(r.mu) < 1e-7 && a.push("\u03BC = 0: z\u{1D4CC}\u2080 = z\u{1D4CC} y \u2113\u{1D4CC} = y\u{1D4CC}; \u03B3 tambi\xE9n aparece directamente entre z\u2095 y z\u{1D4CC}."), Math.abs(r.gamma) < 1e-7 && Math.abs(r.mu) < 89.999 && a.push("\u03B3 = 0: \u2113\u{1D4CC} es la normal horizontal a la trayectoria hacia la derecha. y\u{1D4CC} = cos \u03BC \xB7 \u2113\u{1D4CC} + sen \u03BC \xB7 z\u2095. En un viraje a la derecha, \u2113\u{1D4CC} apunta al centro; y\u{1D4CC} solo coincide con ella si \u03BC = 0. En un viraje a la izquierda, la direcci\xF3n al centro es \u2212\u2113\u{1D4CC}."), e && ["phi", "mu", "theta", "gamma"].includes(e) && a.push("\u2113 es la intersecci\xF3n del plano transversal con el horizontal; z\u2080 es el eje tras gui\xF1ada y asiento, antes del balance. No son proyecciones arbitrarias de y o z."), a
}

function uh(i, e) {
  let t = {
    psi: "chi",
    theta: "gamma",
    phi: "mu",
    chi: "psi",
    gamma: "theta",
    mu: "phi"
  } [e];
  if (!t) return null;
  let n = Xr(i, e),
    s = Xr(i, t);
  return n.every((r, a) => qt(Pn(r.start, it(s[a].start, -1))) < 1e-7 && qt(Pn(r.end, it(s[a].end, -1))) < 1e-7 && Math.abs(r.angle - s[a].angle) < 1e-6) ? t : null
}
