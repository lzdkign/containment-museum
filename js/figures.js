// Procedurally modelled mannequins, suits, masks and helmets. Figures face +Z, feet at y=0, ~1.78 m tall.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { M } from './materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
export function mesh(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  if (s) Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); return m;
}
// Tapered limb between two points with rounded ends.
export function limb(g, a, b, r1, r2, mat, seg = 14) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, seg, 1, true), mat);
  c.position.copy(a).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(UP, d.normalize()); g.add(c);
  g.add(mesh(new THREE.SphereGeometry(r1, seg, 10), mat, a.x, a.y, a.z));
  g.add(mesh(new THREE.SphereGeometry(r2, seg, 10), mat, b.x, b.y, b.z));
  return c;
}
export function tube(g, pts, r, mat, seg = 40, ribbed = false) {
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), mat));
  if (ribbed) for (let i = 1; i < seg; i += 2) { const p = curve.getPointAt(i / seg), t = curve.getTangentAt(i / seg); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * .28, 6, 12), mat); ring.position.copy(p); ring.quaternion.setFromUnitVectors(V(0, 0, 1), t); g.add(ring); }
}
function lathe(points, mat, sx = 1, sz = 1, seg = 28) {
  const m = new THREE.Mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat); m.scale.set(sx, 1, sz); return m;
}
function rbox(w, h, d, r, mat, x, y, z, rx = 0, ry = 0, rz = 0) { return mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, rx, ry, rz); }

// Skeleton key points
const J = {
  head: V(0, 1.645, 0), neck: V(0, 1.53, 0),
  sh: (s) => V(s * .198, 1.425, -.01), el: (s) => V(s * .238, 1.13, -.01), wr: (s) => V(s * .252, .875, .055),
  hip: (s) => V(s * .095, .93, 0), kn: (s) => V(s * .1, .51, .02), an: (s) => V(s * .1, .1, 0),
};

const TORSO = [[.001, .86], [.15, .87], [.175, .95], [.172, 1.02], [.148, 1.11], [.158, 1.22], [.178, 1.32], [.18, 1.39], [.16, 1.45], [.1, 1.5], [.05, 1.53], [.001, 1.535]];

// ---- Body: base mannequin or clothed body ----
function body(g, o) {
  const sp = o.spread || 1, SH = s => { const v = J.sh(s); v.x *= sp; return v; }, EL = s => { const v = J.el(s); v.x *= sp; v.x += s * (sp - 1) * .05; return v; }, WR = s => { const v = J.wr(s); v.x *= sp; v.x += s * (sp - 1) * .08; return v; };
  const inf = o.inflate || 1, mat = o.suit || M.mannequin(), skin = M.mannequin();
  const t = lathe(TORSO.map(([r, y]) => [r * inf, y]), mat, 1.18, .66 * (inf > 1.15 ? 1.12 : 1)); g.add(t);
  // neck
  g.add(mesh(new THREE.CylinderGeometry(.048, .055, .14, 14), o.neckCovered ? mat : skin, 0, 1.53, 0));
  for (const s of [-1, 1]) {
    const sleeve = o.sleeve || mat;
    g.add(mesh(new THREE.SphereGeometry(.062 * inf, 16, 12), sleeve, SH(s).x * .93, SH(s).y - .01, SH(s).z, 0, 0, 0, [1, .9, 1]));
    limb(g, SH(s), EL(s), .056 * inf, .047 * inf, sleeve);
    const wr = WR(s); limb(g, EL(s), wr.clone().add(V(0, .05, 0)), .047 * inf, .038 * inf, sleeve);
    // hand / glove
    const gm = o.gloves || skin, gs = o.gloves ? 1.15 : 1;
    const hand = mesh(new THREE.SphereGeometry(.042 * gs, 16, 12), gm, wr.x + s * .004, wr.y - .045, wr.z, 0, 0, 0, [.62, 1.7, 1.05]); g.add(hand);
    g.add(mesh(new THREE.CapsuleGeometry(.013 * gs, .035, 4, 8), gm, wr.x - s * .006, wr.y - .04, wr.z + .04, .45, 0, 0));
    if (o.gauntlet) limb(g, wr.clone().add(V(0, .1, 0)), wr.clone().add(V(0, -.01, 0)), .058, .052, o.gloves);
    // legs
    const leg = o.legs || mat;
    limb(g, J.hip(s), J.kn(s), .088 * inf, .062 * inf, leg);
    limb(g, J.kn(s), J.an(s).clone().add(V(0, .06, 0)), .062 * inf, .045 * inf, leg);
    // boots
    const bm = o.boots || skin, b = J.an(s);
    if (o.boots) {
      g.add(mesh(new THREE.CylinderGeometry(.068, .07, o.tallBoots ? .36 : .16, 16), bm, b.x, o.tallBoots ? .2 : .1, b.z));
      g.add(rbox(.115, .085, .28, .035, bm, b.x, .043, b.z + .05));
      g.add(rbox(.12, .022, .29, .01, M.rubber(0x121212), b.x, .011, b.z + .05));
    } else g.add(rbox(.09, .07, .24, .03, skin, b.x, .035, b.z + .05));
  }
  if (o.suit && !o.encap) g.add(mesh(new THREE.TorusGeometry(.06, .016, 8, 20), mat, 0, 1.495, 0, Math.PI / 2 - .15, 0, 0, [1.05, 1, 1]));
  // hips cover (pelvis) to join legs
  g.add(mesh(new THREE.SphereGeometry(.17 * inf, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat, 0, .93, 0, 0, 0, 0, [1.1, .5, .72]));
  // head (skin) unless fully covered
  if (!o.hideHead) {
    g.add(mesh(new THREE.SphereGeometry(.105, 28, 20), skin, J.head.x, J.head.y, J.head.z, 0, 0, 0, [.88, 1.13, 1]));
    g.add(mesh(new THREE.SphereGeometry(.03, 10, 8), skin, 0, 1.635, .1, 0, 0, 0, [.7, 1.2, .8])); // nose ridge
  }
}

// ---- Face/head gear ----
function eyepieces(g, y, z, sep, r, rim, ry = .0) {
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(r * 1.25, r * 1.25, .022, 20), rim, s * sep, y, z, Math.PI / 2, 0, s * ry));
    g.add(mesh(new THREE.CylinderGeometry(r, r, .024, 20), M.lens(), s * sep, y, z + .003, Math.PI / 2));
  }
}
function canister(g, x, y, z, rx, r = .045, l = .09, mat = M.darkMetal()) {
  const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.x = rx;
  c.add(mesh(new THREE.CylinderGeometry(r, r, l, 22), mat));
  for (const k of [-.35, 0, .35]) c.add(mesh(new THREE.TorusGeometry(r, .004, 6, 22), mat, 0, k * l, 0, Math.PI / 2));
  c.add(mesh(new THREE.CylinderGeometry(r * .55, r * .6, .02, 16), M.rubber(), 0, l / 2 + .008, 0));
  g.add(c); return c;
}
function facepiece(g, mat, { scale = [1, 1, 1], y = 1.625 } = {}) {
  g.add(mesh(new THREE.SphereGeometry(.122, 28, 20, -Math.PI * .5, Math.PI, .25, 2.35), mat, 0, y, .004, 0, 0, 0, [.92 * scale[0], 1.12 * scale[1], 1.02 * scale[2]]));
  // head harness straps
  for (const [yy, a] of [[1.69, .4], [1.62, 0], [1.56, -.3]]) g.add(mesh(new THREE.TorusGeometry(.108, .007, 6, 30, Math.PI), M.rubber(0x2a2724), 0, yy, -.005, Math.PI / 2 + a * .3, 0, Math.PI, [.92, 1, 1]));
}
const GEAR = {
  // Hypo / PH flannel hood
  phHood(g, o) {
    const cloth = M.fabric(o.hoodColor || 0x8f8160, .95);
    g.add(lathe([[.001, 1.82], [.07, 1.81], [.13, 1.76], [.145, 1.66], [.14, 1.56], [.13, 1.5], [.2, 1.46], [.24, 1.43]], cloth, .95, .9));
    if (o.mica) g.add(mesh(new THREE.PlaneGeometry(.17, .065), M.visor(), 0, 1.66, .136));
    else eyepieces(g, 1.665, .13, .045, .022, M.brass());
    if (o.valve) { g.add(mesh(new THREE.CylinderGeometry(.014, .014, .07, 10), M.rubber(0x5b4a34), 0, 1.565, .16, 1.2)); }
  },
  gasmask(g, o) { // generic military / civilian mask with front canister
    const rub = o.maskMat || M.rubber(0x1d1d1d, .55);
    facepiece(g, rub);
    eyepieces(g, 1.66, .118, .042, o.eyeR || .026, o.rim || M.darkMetal(), .15);
    g.add(mesh(new THREE.CylinderGeometry(.03, .036, .05, 16), rub, 0, 1.575, .12, 1.3)); // snout
    if (o.canister === 'front') canister(g, 0, 1.53, .16, 1.0, .042, .085, o.canMat);
    if (o.canister === 'side') canister(g, -.1, 1.57, .1, 1.3, .05, .07, o.canMat).rotation.z = .7;
    if (o.hose) tube(g, [V(0, 1.56, .14), V(0, 1.47, .2), V(.02, 1.36, .17), V(.05, 1.27, .17)], .017, M.rubber(0x262626), 40, true);
  },
  gp5(g, o) { // full rubber helmet-mask (head fully enclosed)
    const rub = M.rubber(o.rubColor || 0x3f4a3d, .5);
    g.add(mesh(new THREE.SphereGeometry(.124, 28, 22), rub, 0, 1.655, -.005, 0, 0, 0, [.92, 1.15, 1.04]));
    eyepieces(g, 1.665, .12, .043, .027, M.darkMetal(), .1);
    canister(g, 0, 1.535, .155, 1.05, .05, .1, M.paint(0x4c5544, .6, .3));
  },
  m17(g, o) {
    const rub = M.rubber(0x252725, .5);
    facepiece(g, rub, { scale: [1.12, 1, 1] });
    for (const s of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(.055, 16, 12), rub, s * .075, 1.58, .085, 0, 0, 0, [1, 1, .6]));
    eyepieces(g, 1.665, .118, .044, .028, M.darkMetal(), .1);
    g.add(mesh(new THREE.CylinderGeometry(.026, .03, .04, 14), M.darkMetal(), 0, 1.565, .125, 1.3));
    if (o.hood !== false) GEAR.hood(g, { color: 0x3d4436 });
  },
  panoramic(g, o) { // modern M50/CBRN mask: single visor, twin cheek filters
    const rub = M.rubber(0x1c1c1c, .5);
    facepiece(g, rub, { scale: [1.06, 1.02, 1.04] });
    g.add(mesh(new THREE.SphereGeometry(.124, 28, 14, -Math.PI * .32, Math.PI * .64, 1.05, .55), M.visor(), 0, 1.625, .012, 0, 0, 0, [.95, 1.18, 1.05]));
    if (o.twin !== false) for (const s of [-1, 1]) canister(g, s * .095, 1.56, .07, Math.PI / 2, .045, .03, M.paint(0x2c2e2b, .6, .2)).rotation.set(1.57, 0, s * -1.0);
    else canister(g, 0, 1.54, .15, 1.05, .048, .07, M.paint(0x2c2e2b, .6, .2));
  },
  fullface(g, o) { GEAR.panoramic(g, o); },
  hood(g, o) {
    const m = M.fabric(o.color || 0x3d4436, .85);
    g.add(mesh(new THREE.SphereGeometry(.14, 24, 18, Math.PI * .3, Math.PI * 1.4), m, 0, 1.66, -.015, 0, 0, 0, [.98, 1.12, 1.02]));
    g.add(lathe([[.1, 1.56], [.15, 1.5], [.22, 1.44], [.25, 1.4]], m, 1.02, .8));
  },
  lepestok(g) {
    g.add(mesh(new THREE.SphereGeometry(.075, 20, 10, 0, Math.PI * 2, 0, 1.1), M.fabric(0xf2f0ea, .95), 0, 1.6, .1, Math.PI / 2, 0, 0, [1, .55, 1]));
    g.add(mesh(new THREE.TorusGeometry(.104, .003, 4, 30), M.fabric(0xdddddd), 0, 1.63, 0, Math.PI / 2, 0, 0, [.9, 1, 1]));
  },
  n95(g, o) {
    g.add(mesh(new THREE.SphereGeometry(.07, 20, 10, 0, Math.PI * 2, 0, 1.3), M.fabric(o.color || 0xeeeeea, .9), 0, 1.595, .1, Math.PI / 2, 0, 0, [1.1, .6, 1]));
  },
  cap(g, o) { g.add(mesh(new THREE.SphereGeometry(.112, 24, 12, 0, Math.PI * 2, 0, 1.45), M.fabric(o.color || 0xe9e7df), 0, 1.66, 0, 0, 0, 0, [.95, 1.0, 1.04])); },
  surgicalCap(g, o) { g.add(mesh(new THREE.SphereGeometry(.115, 24, 12, 0, Math.PI * 2, 0, 1.6), M.fabric(o.color || 0xdfe6e3), 0, 1.65, -.005, 0, 0, 0, [.95, 1.05, 1.05])); },
  goggles(g) {
    g.add(rbox(.17, .055, .05, .02, M.visor(), 0, 1.67, .1));
    g.add(mesh(new THREE.TorusGeometry(.108, .008, 6, 30), M.rubber(0x333333), 0, 1.67, 0, Math.PI / 2, 0, 0, [.9, 1, 1]));
  },
  faceshield(g) {
    g.add(mesh(new THREE.CylinderGeometry(.15, .16, .27, 28, 1, true, -1.2, 2.4), M.visor(), 0, 1.6, -.03));
    g.add(mesh(new THREE.TorusGeometry(.13, .012, 6, 30, Math.PI * 1.1), M.paint(0x5d7a8a, .5), 0, 1.74, -.01, Math.PI / 2, 0, -.05));
  },
  hardhat(g, o) {
    const m = M.paint(o.color || 0xd9d3c4, .35);
    g.add(mesh(new THREE.SphereGeometry(.128, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 1.69, 0, 0, 0, 0, [.95, .95, 1.08]));
    g.add(mesh(new THREE.CylinderGeometry(.15, .15, .012, 28), m, 0, 1.692, .02, 0, 0, 0, [.9, 1, 1.08]));
    g.add(rbox(.15, .035, .02, .01, M.visor(), 0, 1.655, .105));
  },
  brodie(g, o) {
    const m = M.paint(o.color || 0x4e5039, .7, .4);
    g.add(mesh(new THREE.SphereGeometry(.13, 26, 12, 0, Math.PI * 2, 0, 1.15), m, 0, 1.68, 0, 0, 0, 0, [1, .62, 1.06]));
    g.add(mesh(new THREE.CylinderGeometry(.2, .2, .01, 32), m, 0, 1.73, 0));
  },
  kevlar(g, o) {
    const m = M.fabric(o.helmetColor || 0x5b5f45, .85);
    g.add(mesh(new THREE.SphereGeometry(.142, 28, 14, 0, Math.PI * 2, 0, 1.5), m, 0, 1.665, -.01, 0, 0, 0, [.95, .95, 1.08]));
    g.add(mesh(new THREE.TorusGeometry(.137, .012, 6, 30), m, 0, 1.675, -.01, Math.PI / 2 + .08, 0, 0, [.95, 1.08, 1]));
  },
  eod(g) {
    const m = M.paint(0x3d4235, .7);
    g.add(mesh(new THREE.SphereGeometry(.17, 28, 22), m, 0, 1.68, -.01, 0, 0, 0, [.95, 1.05, 1.05]));
    g.add(mesh(new THREE.SphereGeometry(.17, 28, 14, -Math.PI * .3, Math.PI * .6, .95, .9), M.visor(), 0, 1.68, .015, 0, 0, 0, [.95, 1.05, 1.08]));
    g.add(lathe([[.13, 1.56], [.24, 1.5], [.3, 1.4], [.31, 1.34]], m, 1.1, .85));
  },
  firehelmet(g) {
    GEAR.panoramic(g, { twin: false });
    const m = M.paint(0xeeeeea, .35);
    g.add(mesh(new THREE.SphereGeometry(.14, 26, 12, 0, Math.PI * 2, 0, 1.3), m, 0, 1.69, -.01, 0, 0, 0, [.95, .9, 1.1]));
    g.add(mesh(new THREE.CylinderGeometry(.155, .175, .015, 30), m, 0, 1.69, -.05, -.12, 0, 0, [.85, 1, 1.25]));
  },
  paprHood(g, o) {
    const m = M.tyvek();
    g.add(lathe([[.001, 1.84], [.09, 1.83], [.155, 1.77], [.17, 1.64], [.17, 1.54], [.25, 1.44], [.3, 1.36], [.3, 1.3]], m, .98, .92));
    g.add(mesh(new THREE.CylinderGeometry(.178, .178, .19, 26, 1, true, -.85, 1.7), M.visor(), 0, 1.65, 0));
    tube(g, [V(0, 1.6, -.15), V(.05, 1.4, -.2), V(.12, 1.15, -.18), V(.16, 1.02, -.13)], .02, M.rubber(0x2c2c2c), 30, true);
  },
};

// ---- Body-worn equipment ----
function scba(g, o = {}) {
  const tankMat = o.tankMat || M.paint(0xb8b8b2, .3, .6);
  g.add(rbox(.3, .58, .04, .015, M.blackSatin(), 0, 1.15, -.17));
  g.add(mesh(new THREE.CapsuleGeometry(.085, .44, 8, 22), tankMat, 0, 1.13, -.26));
  g.add(mesh(new THREE.CylinderGeometry(.03, .03, .05, 12), M.steel(), 0, .86, -.26));
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(.16, .022, 6, 20, 2.3), M.blackSatin(), s * .1, 1.32, -.02, 0, Math.PI / 2, 0, [1, 1.3, .75]));
  g.add(rbox(.36, .07, .26, .02, M.blackSatin(), 0, .98, -.02));
  if (o.hose !== false) tube(g, [V(.05, 1.25, -.22), V(.17, 1.3, -.05), V(.12, 1.45, .12), V(.03, 1.55, .15)], .012, M.rubber(0x181818));
}
function encapsulated(g, o) {
  const s = o.suit;
  g.add(lathe([[.001, .88], [.2, .9], [.235, 1.0], [.24, 1.12], [.25, 1.28], [.26, 1.4], [.25, 1.5], [.235, 1.6], [.225, 1.72], [.19, 1.82], [.1, 1.88], [.001, 1.895]], s, 1.18, .92));
  g.add(mesh(new THREE.SphereGeometry(.24, 24, 16), s, 0, 1.28, -.14, 0, 0, 0, [.95, 1.35, .7])); // SCBA hump
  // visor: curved window
  g.add(mesh(new THREE.CylinderGeometry(.242, .242, .3, 30, 1, true, -.78, 1.56), M.visor(), 0, 1.62, .025, 0, 0, 0, [1.16, 1, .98]));
  for (const y of [1.47, 1.77]) g.add(mesh(new THREE.CylinderGeometry(.244, .244, .01, 30, 1, true, -.8, 1.6), M.rubber(0x3a3d33), 0, y, .02, 0, 0, 0, [1.16, 1, .98]));
  // hood seam and baggy folds
  for (const y of [1.08, 1.2]) g.add(mesh(new THREE.TorusGeometry(.245, .01, 6, 32), s, 0, y, 0, Math.PI / 2 + (y - 1.1) * .4, 0, 0, [1.17, .92, 1]));
  // inner wearer silhouette behind visor
  g.add(mesh(new THREE.SphereGeometry(.105, 18, 14), M.mannequinDark(), 0, 1.63, -.02, 0, 0, 0, [.88, 1.12, 1]));
  // zipper flap & exhaust valves
  g.add(rbox(.04, .5, .02, .01, s, .1, 1.2, .21, 0, 0, .12));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(.028, .028, .015, 16), M.paint(0x333333, .5), sx * .2, 1.3, .2, Math.PI / 2, 0, 0));
  g.add(mesh(new THREE.TorusGeometry(.245, .02, 8, 30), M.rubber(0x262626), 0, 1.0, 0, Math.PI / 2, 0, 0, [1.18, .9, 1]));
}

/**
 * Build a figure. o: { suit, inflate, gloves, boots, legs, sleeve, head:[gear names], gearOpts, scba, encap, apron, lead, cape, coat, bag, papr, gown, tape, dosimeter, plinth }
 */
export function figure(o = {}) {
  const g = new THREE.Group();
  if (o.encap) {
    body(g, { ...o, inflate: 1.3, hideHead: true, spread: 1.32 });
    encapsulated(g, o);
  } else {
    body(g, { ...o, hideHead: o.hideHead });
  }
  for (const h of (o.head || [])) GEAR[h](g, o.gearOpts || {});
  if (o.scba) scba(g, o.scba === true ? {} : o.scba);
  if (o.apron) { // lead or rubber apron
    const m = o.apron === 'lead' ? M.lead() : o.apron;
    g.add(mesh(new THREE.CylinderGeometry(.24, .25, .78, 24, 1, true, -1.2, 2.4), m, 0, 1.06, -.03, 0, 0, 0, [1, 1, .65]));
    g.add(mesh(new THREE.CylinderGeometry(.19, .23, .16, 20, 1, true, -1.1, 2.2), m, 0, 1.47, -.02, 0, 0, 0, [1, 1, .62]));
  }
  if (o.lead) { // improvised "bio-robot" plates
    const m = M.lead();
    g.add(rbox(.36, .42, .025, .01, m, 0, 1.22, .145, -.05));
    g.add(rbox(.36, .42, .025, .01, m, 0, 1.22, -.15, .05));
    g.add(rbox(.3, .22, .02, .01, m, 0, .82, .13, .05));
    for (const s of [-1, 1]) g.add(rbox(.12, .28, .02, .01, m, s * .1, .32, .08, .05));
    g.add(mesh(new THREE.SphereGeometry(.135, 20, 10, 0, Math.PI * 2, 0, 1.3), m, 0, 1.66, -.01, 0, 0, 0, [.95, .9, 1.05]));
  }
  if (o.cape) g.add(lathe([[.1, 1.52], [.2, 1.47], [.29, 1.38], [.34, 1.1], [.4, .7], [.42, .62]], o.cape, 1.02, .78, 32));
  if (o.coat) g.add(lathe([[.1, 1.5], [.21, 1.45], [.25, 1.3], [.27, 1.0], [.31, .55], [.32, .5]], o.coat, 1.1, .78, 32));
  if (o.hipBag) { g.add(rbox(.12, .2, .2, .02, M.fabric(o.hipBag, .9), -.24, .9, .02)); }
  if (o.bag) { g.add(rbox(.24, .2, .1, .02, M.fabric(o.bag, .9), 0, 1.25, .17)); g.add(mesh(new THREE.TorusGeometry(.26, .012, 5, 24), M.fabric(o.bag), 0, 1.45, 0, 1.3, 0, .6)); }
  if (o.belt) g.add(mesh(new THREE.TorusGeometry(.18, .02, 6, 28), o.belt, 0, 1.02, 0, Math.PI / 2, 0, 0, [1.16, .7, 1]));
  if (o.papr) { g.add(rbox(.2, .12, .09, .02, M.paint(0x2e3134, .5), .1, 1.02, -.15, 0, .5)); canister(g, .19, 1.02, -.17, 0, .04, .05); }
  if (o.gown) g.add(mesh(new THREE.CylinderGeometry(.22, .27, .9, 28, 1, true, -1.25, 2.5), o.gown, 0, 1.0, -.02, 0, 0, 0, [1.05, 1, .7]));
  if (o.tape) for (const s of [-1, 1]) {
    const w = J.wr(s), a = J.an(s);
    g.add(mesh(new THREE.CylinderGeometry(.06, .06, .05, 14), o.tape, w.x, w.y + .08, w.z));
    g.add(mesh(new THREE.CylinderGeometry(.075, .075, .05, 14), o.tape, a.x, .22, a.z));
  }
  if (o.dosimeter) g.add(rbox(.04, .07, .02, .006, M.paint(0x30302e, .4), .1, 1.33, .15));
  if (o.vest) g.add(mesh(new THREE.CylinderGeometry(.2, .19, .45, 24, 1, true), o.vest, 0, 1.22, 0, 0, 0, 0, [1.18, 1, .72]));
  if (o.padding) { // EOD suit bulk
    g.add(lathe([[.001, .8], [.24, .82], [.27, 1.1], [.28, 1.35], [.25, 1.48], [.12, 1.52]], o.suit, 1.2, .85));
    g.add(rbox(.42, .55, .06, .03, o.suit, 0, 1.15, .2));
  }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// Head-and-shoulders bust for displaying masks
export function bust(gear, gearOpts = {}, mat = M.mannequin()) {
  const g = new THREE.Group();
  g.add(lathe([[.001, 1.3], [.16, 1.31], [.2, 1.38], [.18, 1.45], [.1, 1.5], [.05, 1.53], [.001, 1.535]], mat, 1.18, .66));
  g.add(mesh(new THREE.CylinderGeometry(.048, .055, .14, 14), mat, 0, 1.53, 0));
  g.add(mesh(new THREE.SphereGeometry(.105, 28, 20), mat, 0, 1.645, 0, 0, 0, 0, [.88, 1.13, 1]));
  for (const h of gear) GEAR[h](g, gearOpts);
  g.position.y = -1.3;
  const w = new THREE.Group(); w.add(g); return w;
}
export { GEAR, rbox, lathe };
