// ASTROVIEW-KEEP: geometry-math
var Ue = i => i * Math.PI / 180,
  nt = i => i * 180 / Math.PI,
  mn = (i, e, t) => Math.max(e, Math.min(t, i)),
  nh = [1, 0, 0, 0, 1, 0, 0, 0, 1],
  Di = i => [i[0], i[3], i[6], i[1], i[4], i[7], i[2], i[5], i[8]];

function Rn(i, e) {
  return Array.from({
    length: 9
  }, (t, n) => {
    let s = Math.floor(n / 3),
      r = n % 3;
    return i[s * 3] * e[r] + i[s * 3 + 1] * e[r + 3] + i[s * 3 + 2] * e[r + 6]
  })
}
var ri = (i, e) => [0, 1, 2].map(t => i[3 * t] * e[0] + i[3 * t + 1] * e[1] + i[3 * t + 2] * e[2]),
  Nt = (i, e) => [i[e], i[e + 3], i[e + 6]],
  Pn = (i, e) => i.map((t, n) => t + e[n]),
  it = (i, e) => i.map(t => t * e),
  Nr = (i, e) => i.reduce((t, n, s) => t + n * e[s], 0),
  qt = i => Math.hypot(...i),
  Ur = i => it(i, 1 / (qt(i) || 1));

function Li(i, e, t) {
  let [n, s, r] = [i, e, t].map(Ue), a = Math.cos(n), o = Math.sin(n), l = Math.cos(s), c = Math.sin(s), h = Math.cos(r), u = Math.sin(r);
  return [a * l, a * c * u - o * h, a * c * h + o * u, o * l, o * c * u + a * h, o * c * h - a * u, -c, l * u, l * h]
}

function Ii(i) {
  let e = Math.asin(mn(-i[6], -1, 1)),
    t, n, s = Math.abs(Math.cos(e)) < 1e-7;
  return s ? (t = Math.atan2(-i[1], i[4]), n = 0) : (t = Math.atan2(i[3], i[0]), n = Math.atan2(i[7], i[8])), {
    yaw: nt(t),
    pitch: nt(e),
    roll: nt(n),
    singular: s
  }
}

function Or(i, e) {
  let [t, n] = [i, e].map(Ue), s = Math.cos(t), r = Math.sin(t), a = Math.cos(n), o = Math.sin(n);
  return [s * a, -s * o, -r, o, a, 0, r * a, -r * o, s]
}

function dd(i, e = "body") {
  let t = Or(i.alpha, i.beta),
    n, s;
  e === "body" ? (n = Li(i.psi, i.theta, i.phi), s = Rn(n, t)) : (s = Li(i.chi, i.gamma, i.mu), n = Rn(s, Di(t)));
  let r = Ii(n),
    a = Ii(s);
  return {
    body: n,
    wind: s,
    angles: {
      psi: r.yaw,
      theta: r.pitch,
      phi: r.roll,
      chi: a.yaw,
      gamma: a.pitch,
      mu: a.roll,
      alpha: i.alpha,
      beta: i.beta
    },
    singular: r.singular || a.singular
  }
}

function fd(i, e) {
  let [t, n] = [i, e].map(Ue), s = Math.sin(t), r = Math.cos(t), a = Math.sin(n), o = Math.cos(n);
  return Di([-s * o, -a, -r * o, -s * a, o, -r * a, r, 0, -s])
}
