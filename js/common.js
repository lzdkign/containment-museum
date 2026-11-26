import { model } from './assets.js';
// Gallery helpers shared by rooms.
import * as THREE from 'three';
import { M } from './materials.js';
import { B, RB, grp, at, vitrine, plinth, placard, wallText, canvasPanel } from './builders.js';
import { figure, bust } from './figures.js';
import * as T from './textures.js';

// Slanted label lectern. Front faces +Z (rotate with ry). Returns {group, labelPos}
export function lectern(ctx, id, x, z, ry = 0, { theme = 'light', w = .46, h = .32, number } = {}) {
  const g = new THREE.Group();
  g.add(B(.06, .92, .06, M.darkMetal(), 0, .46, -.04));
  g.add(B(.3, .012, .22, M.darkMetal(), 0, .006, -.04));
  g.position.set(x, 0, z); g.rotation.y = ry; ctx.add(g);
  const tilt = .6, p = new THREE.Vector3(0, 1.02, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z));
  const holder = new THREE.Group(); holder.position.copy(p); holder.rotation.set(0, ry, 0);
  const back = B(w + .02, h + .02, .02, M.darkMetal(), 0, 0, -.012); back.rotation.x = -tilt; holder.add(back);
  ctx.add(holder);
  // label itself is registered (tappable)
  const lp = new THREE.Vector3(0, 0, .001).applyEuler(new THREE.Euler(-tilt, ry, 0, 'YXZ')).add(p);
  const lab = ctx.label(id, lp.x, lp.y, lp.z, ry, { theme, w, h, tilt, bodyLines: 5, number });
  ctx.collider(x - .2, z - .2, x + .2, z + .2);
  // audio marker on the lectern post, facing the visitor
  const mp = new THREE.Vector3(0, .72, .0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z)).add(new THREE.Vector3(0, 0, 0));
  ctx.marker(id, mp.x, mp.y, mp.z, ry);
  return lab;
}

// Tall vitrine with a full figure. pos x,z, rotation ry (front faces +Z rotated by ry)
export function figureCase(ctx, id, x, z, ry, figs, { w = 1.4, d = 1.1, base = .28, glassH = 2.05, labelOffset = 1.15, light = true, number } = {}) {
  const g = vitrine(w, d, base, glassH, { baseMat: M.plinthCharcoal(), deck: M.plinthGrey() });
  figs.forEach((f, i) => { const n = figs.length; f.position.set(n > 1 ? (i - (n - 1) / 2) * (w / n) : 0, base + .012, f.position.z || 0); g.add(f); });
  g.position.set(x, 0, z); g.rotation.y = ry;
  const fwd = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry));
  const lp = new THREE.Vector3(x, 0, z).addScaledVector(fwd, d / 2 + .45).add(new THREE.Vector3(Math.cos(ry) * (w / 2 - .1), 0, -Math.sin(ry) * (w / 2 - .1)));
  const lightPos = new THREE.Vector3(x, 0, z).addScaledVector(fwd, 1.6);
  ctx.exhibit(id, g, {
    lights: light ? [{ pos: [lightPos.x, ctx.room.h - .45, lightPos.z], target: [x, 1.25, z], angle: .36, intensity: 1.2 }] : [],
    stop: [x + fwd.x * 2.6, z + fwd.z * 2.6, x, 1.3, z],
  });
  lectern(ctx, id, lp.x, lp.z, ry, { number });
  ctx.shadow(x, z, .9, .003, w / d);
  return g;
}

// Waist-high vitrine with busts/objects
export function objectCase(ctx, id, x, z, ry, items, { w = 2.2, d = .8, base = .95, glassH = .85, number, deck = M.plinthWhite() } = {}) {
  const g = vitrine(w, d, base, glassH, { deck });
  items.forEach((it) => { it.position.y += base + .012; g.add(it); });
  g.position.set(x, 0, z); g.rotation.y = ry;
  const fwd = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry));
  const lightPos = new THREE.Vector3(x, 0, z).addScaledVector(fwd, 1.3);
  ctx.exhibit(id, g, {
    lights: [{ pos: [lightPos.x, ctx.room.h - .45, lightPos.z], target: [x, base + .25, z], angle: .32, intensity: 1.0 }],
    stop: [x + fwd.x * 2.2, z + fwd.z * 2.2, x, 1.2, z],
  });
  const lp = new THREE.Vector3(x, 0, z).addScaledVector(fwd, d / 2 + .42).add(new THREE.Vector3(Math.cos(ry) * (w / 2 - .25), 0, -Math.sin(ry) * (w / 2 - .25)));
  lectern(ctx, id, lp.x, lp.z, ry, { number });
  return g;
}

// Display stand for a bust (small acrylic/stone block + bust)
export function bustOn(gear, opts, x, z, h = .32, mat) {
  const g = new THREE.Group();
  g.add(B(.2, h, .2, M.plinthGrey(), 0, h / 2, 0));
  const b = bust(gear, opts, mat); b.position.y = h; b.scale.setScalar(1); g.add(b);
  g.position.set(x, 0, z); return g;
}

// Wall graphic: title + subtitle lettering on a wall
export function roomTitle(ctx, x, y, z, ry, title, sub, { dark = true, width = 5, size = .42 } = {}) {
  const col = dark ? '#ece7dc' : '#24231f', sc = dark ? '#a8a194' : '#6c665b';
  const lines = [{ text: sub ? sub : '', size: size * .26, font: 'sans', weight: 600, spacing: .3, upper: true, color: sc, gap: 1.9 }, { text: title, size, gap: 1.15 }];
  const m = wallText(lines, { width, height: size * 2.2, color: col });
  m.position.set(x, y, z); m.rotation.y = ry; ctx.add(m); return m;
}

export function priceTag(text, w = .07, h = .04) {
  const c = T.makeCanvas(140, 80), g = c.getContext('2d');
  g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, 140, 80); g.fillStyle = '#1e1d1b'; g.font = `500 34px ${T.SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 70, 42);
  const t = T.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.userData.noBatch = true; m.castShadow = false;
  return m;
}
// Place a CC0 prop model (Poly Haven) — see CREDITS
export function prop(name, x, y, z, ry = 0, s = 1) { const m = model(name, { scale: s }); m.position.set(x, y, z); m.rotation.y = ry; return m; }
export { figure, bust, B, RB, grp, at, vitrine, plinth, placard, wallText, canvasPanel, M, T };
