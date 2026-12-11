// ASTROVIEW-KEEP: aircraft-models
var Wr = {
  c172p: "Ala alta \xB7 montantes \xB7 tren triciclo",
  b737: "Ala en flecha \xB7 dos turbofanes",
  j3cub: "Ala alta \xB7 tren de cola \xB7 h\xE9lice",
  sgs126: "Planeador \xB7 alas largas \xB7 rueda central",
  p51d: "Ala baja \xB7 cabina de burbuja \xB7 cuatro palas",
  albatross: "Alas extendidas \xB7 plumaje y pico",
  plane: "Avi\xF3n did\xE1ctico de referencia"
};

function ai(i) {
  return Object.hasOwn(Wr, i) ? i : "plane"
}

function No(i) {
  let e = new Set;
  i.traverse(t => {
    if (t.geometry?.dispose(), t.material)
      for (let n of Array.isArray(t.material) ? t.material : [t.material]) e.add(n)
  });
  for (let t of e) t.dispose()
}

function Qs(i, e = {}) {
  return new Qi({
    color: i,
    roughness: .55,
    metalness: .18,
    ...e
  })
}

function Kt(i, e, t, n = [0, 0, 0]) {
  let s = new dt(e, t);
  return s.position.set(...n), i.add(s), s
}

function Gr(i, e, t, n = 0, s = .06) {
  let r = new Ai;
  r.moveTo(...e[0]);
  for (let a of e.slice(1)) r.lineTo(...a);
  return r.closePath(), Kt(i, new Ki(r, {
    depth: s,
    bevelEnabled: !1
  }), t, [0, 0, n])
}

function Do(i, e, t, n, s) {
  let r = new D(...t).sub(new D(...e)),
    a = Kt(i, new kn(n, n, r.length(), 10), s, e.map((o, l) => (o + t[l]) / 2));
  return a.quaternion.setFromUnitVectors(new D(0, 1, 0), r.normalize()), a
}

function zx(i, e, t, n) {
  for (let r = 0; r < t; r++) {
    let a = new Ft;
    a.position.x = e, a.rotation.x = r * Math.PI * 2 / t, Kt(a, new Si(.045, .98, .13), n, [0, .54, 0]), i.add(a)
  }
  let s = Kt(i, new Cr(.18, .43, 22), Qs("#d5dce4"), [e + .15, 0, 0]);
  s.rotation.z = -Math.PI / 2
}

function er(i = "plane") {
  let e = ai(i);
  if (e === "albatross") {
    let R = Bx();
    return R.userData.kind = e, R.userData.description = Wr[e], R
  }
  let t = new Ft,
    n = e === "b737",
    s = e === "j3cub",
    r = e === "sgs126",
    a = e === "p51d",
    o = e === "c172p" || s,
    l = Qs(s ? "#e8bb3a" : a ? "#b9c4c9" : "#e9eef1"),
    c = Qs(s ? "#27383b" : a ? "#8a393d" : r ? "#9b3d3b" : "#2c6684"),
    h = Qs("#254658", {
      roughness: .18,
      metalness: .35
    }),
    u = Qs("#25313b"),
    p = Qs("#ccd6dd"),
    f = n ? 3.1 : 2.65,
    g = n ? .35 : r ? .18 : s ? .25 : .28,
    _ = [
      [-f, .025],
      [-f * .87, g * .5],
      [-f * .42, g * .85],
      [.15, g],
      [f * .55, g * .92],
      [f * .85, g * .55],
      [f, .03]
    ].map(([R, b]) => new ge(b, R)),
    m = Kt(t, new uo(_, 32), l);
  m.rotation.z = -Math.PI / 2;
  let d = n ? 2.8 : r ? 5.2 : s ? 4.3 : a ? 3.1 : 3.65,
    S = o ? -.29 : r ? -.07 : .1;
  for (let R of [-1, 1]) {
    let b = n ? -1.55 : r ? -.3 : a ? -.38 : 0;
    if (Gr(t, [
        [.65, R * .12],
        [b + .3, R * d],
        [b - .32, R * d],
        [-.78, R * .16]
      ], l, S), Gr(t, [
        [b + .3, R * d],
        [b + .35, R * (d - .24)],
        [b - .35, R * (d - .24)],
        [b - .32, R * d]
      ], c, S - .006, .075), Gr(t, [
        [-1.55, R * .08],
        [-2.12, R * 1.05],
        [-2.58, R * 1.05],
        [-2.3, R * .05]
      ], c, 0, .055), o) {
      Do(t, [-.3, R * .22, .2], [-.15, R * 2.45, S + .03], .025, p);
      let I = Kt(t, new kn(.17, .17, .11, 20), u, [-.05, R * .7, .85]);
      Do(t, [-.1, R * .2, .2], [-.05, R * .7, .82], .035, u)
    }
    if (n) {
      let I = Kt(t, new kn(.24, .29, 1.05, 28), l, [-.18, R * 1.13, .48]);
      I.rotation.z = Math.PI / 2;
      let E = Kt(t, new fo(.205, 28), u, [.351, R * 1.13, .48]);
      E.rotation.y = Math.PI / 2, Do(t, [-.25, R * 1.13, S], [-.18, R * 1.13, .25], .09, c)
    }
    let C = Kt(t, new Zt(.045, 10, 8), new Xt({
      color: R > 0 ? "#299e6d" : "#cf5252"
    }), [b, R * d, S - .02])
  }
  let y = Gr(t, [
    [-1.65, 0],
    [-2.15, -1.02],
    [-2.57, -.92],
    [-2.45, 0]
  ], c, 0, .065);
  if (y.rotation.x = Math.PI / 2, y.position.y = .03, Kt(t, new Zt(1, 28, 16), h, [n ? 1.95 : r ? 1.05 : a ? .55 : .72, 0, -g * .7]).scale.set(n ? .53 : s ? .8 : r ? .73 : .6, n ? .28 : r ? .17 : .23, n ? .18 : s ? .36 : .25), n) {
    for (let R of [-1, 1])
      for (let b = 0; b < 17; b++) Kt(t, new Zt(.04, 8, 6), h, [-1.7 + b * .21, R * .34, -.07]);
    Gr(t, [
      [1.2, .35],
      [-2.65, .18],
      [-2.65, -.18],
      [1.2, -.35]
    ], c, .31, .025)
  } else r || (zx(t, 2.66, a ? 4 : 2, u), a && Kt(t, new Si(.9, .37, .3), c, [-.52, 0, .38]));
  if (o) {
    let R = s ? -2.15 : 1.7;
    Kt(t, new kn(s ? .1 : .13, s ? .1 : .13, .08, 18), u, [R, 0, s ? .45 : .81]), Do(t, [R, 0, .1], [R, 0, s ? .45 : .8], .03, u)
  }
  return r && Kt(t, new kn(.16, .16, .12, 20), u, [.05, 0, .35]), t.userData.kind = e, t.userData.description = Wr[e], t
}

function Bx() {
  let i = new Ft,
    e = new Qi({
      color: 15263454,
      roughness: .85
    }),
    t = new Qi({
      color: 3161677,
      roughness: .85
    }),
    n = new Qi({
      color: 12823669,
      roughness: .75
    }),
    s = new dt(new Zt(1, 28, 18), e);
  s.scale.set(1.1, .28, .32), i.add(s);
  let r = new dt(new Zt(.28, 22, 16), e);
  r.position.set(1, 0, -.15), i.add(r);
  let a = new dt(new Cr(.105, .65, 16), n);
  a.rotation.z = -Math.PI / 2, a.position.set(1.48, 0, -.12), i.add(a);
  for (let l of [-1, 1]) {
    let c = new dt(new Zt(.045, 10, 8), t);
    c.position.set(1.12, l * .23, -.24), i.add(c);
    let h = [
        [.4, l * .15],
        [.18, l * 1.6],
        [-.3, l * 3.25],
        [-1.1, l * 4.5],
        [-1.3, l * 4.45],
        [-.9, l * 3.1],
        [-.65, l * 1.5],
        [-.4, l * .2]
      ],
      u = new Ai;
    u.moveTo(...h[0]);
    for (let _ of h.slice(1)) u.lineTo(..._);
    u.closePath();
    let p = new dt(new Ki(u, {
      depth: .05,
      bevelEnabled: !1
    }), e);
    p.position.z = -.05, i.add(p);
    let f = new Ai;
    f.moveTo(-.3, l * 3.25), f.lineTo(-1.1, l * 4.5), f.lineTo(-1.3, l * 4.45), f.lineTo(-.9, l * 3.1), f.closePath();
    let g = new dt(new Ki(f, {
      depth: .055,
      bevelEnabled: !1
    }), t);
    g.position.z = -.055, i.add(g)
  }
  let o = new Ai;
  return o.moveTo(-.8, -.15), o.lineTo(-1.8, -.45), o.lineTo(-1.65, 0), o.lineTo(-1.8, .45), o.lineTo(-.8, .15), o.closePath(), i.add(new dt(new Ki(o, {
    depth: .05,
    bevelEnabled: !1
  }), t)), i
}
