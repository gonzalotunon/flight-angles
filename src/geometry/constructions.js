// angle-constructions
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
    "ℓᵦ": "ℓᵦ = yᵦ",
    "zᵦ₀": "zᵦ₀ = zᵦ"
  }), Math.abs(t.mu) < 1e-7 && Object.assign(g, {
    "ℓ𝓌": "ℓ𝓌 = y𝓌",
    "z𝓌₀": "z𝓌₀ = z𝓌"
  }), Math.abs(t.theta) < 1e-7 && (g["projₕ xᵦ"] = "projₕ xᵦ = xᵦ"), Math.abs(t.gamma) < 1e-7 && (g["projₕ x𝓌"] = "projₕ x𝓌 = x𝓌"), g.p = "p" + (Math.abs(t.alpha) < 1e-7 ? " = xᵦ" : "") + (Math.abs(t.beta) < 1e-7 ? " = x𝓌" : "");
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
      return [_([1, 0, 0], [0, 1, 0], "xₕ", "projₕ xᵦ"), _([0, 1, 0], [-1, 0, 0], "yₕ", "ℓᵦ")];
    case "chi":
      return [_([1, 0, 0], [0, 1, 0], "xₕ", "projₕ x𝓌"), _([0, 1, 0], [-1, 0, 0], "yₕ", "ℓ𝓌")];
    case "theta":
      return [_(l.heading, r, "projₕ xᵦ", "xᵦ"), _(a, l.heading, "zₕ", "zᵦ₀")];
    case "gamma":
      return [_(c.heading, r, "projₕ x𝓌", "x𝓌"), _(a, c.heading, "zₕ", "z𝓌₀")];
    case "phi":
      return [_(l.side, l.z, "ℓᵦ", "yᵦ"), _(l.z, it(l.side, -1), "zᵦ₀", "zᵦ")];
    case "mu":
      return [_(c.side, c.z, "ℓ𝓌", "y𝓌"), _(c.z, it(c.side, -1), "z𝓌₀", "z𝓌")];
    case "alpha":
      return [_(h, p, "xᵦ", "p"), _(p, it(h, -1), "zᵦ", "z𝓌")];
    case "beta":
      return [_(f, u, "p", "x𝓌"), _(u, it(f, -1), "yᵦ", "y𝓌")];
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
  return l && a.push("The constructions coincide for " + {
    psi: "ψ",
    theta: "θ",
    phi: "φ",
    chi: "χ",
    gamma: "γ",
    mu: "μ"
  } [e] + " and " + {
    psi: "ψ",
    theta: "θ",
    phi: "φ",
    chi: "χ",
    gamma: "γ",
    mu: "μ"
  } [l] + ". They have the same starting and ending directions."), o.length === 3 ? a.push("The body and wind frames coincide: xᵦ = x𝓌, yᵦ = y𝓌, zᵦ = z𝓌. Away from Euler singularities, ψ = χ, θ = γ, and φ = μ.") : o.length && a.push("Coincident axes: " + o.map(c => c + "ᵦ = " + c + "𝓌").join("; ") + ". The other axes may differ."), Math.abs(r.beta) < 1e-7 && o.length < 3 && a.push("At β = 0, yᵦ = y𝓌 and the symmetry planes coincide. You can measure α directly from xᵦ to x𝓌. Roll and yaw may still differ between frames."), ["alpha", "beta"].includes(e) && a.push("p is the direction of V projected onto the body symmetry plane xᵦ–zᵦ. The two arcs measure the same signed angle with perpendicular pairs of directions."), ["theta", "phi"].includes(e) && Math.abs(r.phi) < 1e-7 && a.push("At φ = 0, zᵦ₀ = zᵦ and ℓᵦ = yᵦ. You can also measure θ directly from zₕ to zᵦ."), ["gamma", "mu"].includes(e) && Math.abs(r.mu) < 1e-7 && a.push("At μ = 0, z𝓌₀ = z𝓌 and ℓ𝓌 = y𝓌. You can also measure γ directly from zₕ to z𝓌."), Math.abs(r.gamma) < 1e-7 && Math.abs(r.mu) < 89.999 && a.push("At γ = 0, ℓ𝓌 is the rightward horizontal normal to the flight path. y𝓌 = cos μ · ℓ𝓌 + sin μ · zₕ. In a right turn, ℓ𝓌 points toward the center of the turn. y𝓌 points in that direction only at μ = 0. In a left turn, −ℓ𝓌 points toward the center."), e && ["phi", "mu", "theta", "gamma"].includes(e) && a.push("ℓ is the intersection of the transverse and horizontal planes. z₀ is the z-axis after yaw and pitch, before roll."), a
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
