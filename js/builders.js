import * as THREE from 'three';
import * as BGU from 'three/addons/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { M } from './materials.js';
import * as T from './textures.js';
import { DOOR_H } from './layout.js';
import { EX } from './data.js';

export const WALL_T = 0.15;

// Box with UVs in world units (so procedural textures don't stretch).
export function boxUV(w, h, d, unit = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / unit, uv.getY(k) * dims[f][1] / unit); }
  return g;
}
export function planeUV(w, h, unitU, unitV = unitU) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / unitU, uv.getY(i) * h / unitV);
  return g;
}
export function B(w, h, d, mat, x, y, z, ry = 0, unit = 2) { const m = new THREE.Mesh(boxUV(w, h, d, unit), mat); m.position.set(x, y, z); m.rotation.y = ry; return m; }
export function RB(w, h, d, r, mat, x, y, z, ry = 0) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); m.rotation.y = ry; return m; }
export function grp(...kids) { const g = new THREE.Group(); kids.forEach(k => k && g.add(k)); return g; }
export function at(obj, x, y, z, ry = 0, s = 1) { obj.position.set(x, y, z); obj.rotation.y = ry; obj.scale.setScalar(s); return obj; }

// ---------- Batching: merge static meshes per material to keep draw calls low ----------
export class Batcher {
  constructor() { this.groups = new Map(); }
  addObject(obj) {
    obj.updateMatrixWorld(true);
    obj.traverse(m => {
      if (!m.isMesh || m.userData.noBatch) return;
      const cast = m.castShadow !== false && !m.userData.noCast, recv = true;
      const key = m.material.uuid + (cast ? 'c' : 'n');
      let g = m.geometry.clone();
      if (!g.index) { const n = g.attributes.position.count, idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); }
      const vcol = !!m.material.vertexColors;
      for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', ...(vcol ? ['color'] : [])].includes(a)) g.deleteAttribute(a);
      if (vcol && !g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4).fill(1), 4));
      if (vcol && g.attributes.color.itemSize === 3) { const c3 = g.attributes.color, c4 = new Float32Array(c3.count * 4); for (let i = 0; i < c3.count; i++) { c4[i * 4] = c3.getX(i); c4[i * 4 + 1] = c3.getY(i); c4[i * 4 + 2] = c3.getZ(i); c4[i * 4 + 3] = 1; } g.setAttribute('color', new THREE.BufferAttribute(c4, 4)); }
      if (m.matrixWorld.determinant() < 0 && g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(m.matrixWorld);
      g.clearGroups();
      if (!this.groups.has(key)) this.groups.set(key, { mat: m.material, cast, geos: [] });
      this.groups.get(key).geos.push(g);
    });
  }
  flush(parent) {
    let n = 0;
    for (const { mat, cast, geos } of this.groups.values()) {
      const merged = BGU.mergeGeometries(geos, false); if (!merged) { console.warn('merge failed', mat.name); continue; }
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat); mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = !mat.transparent;
      mesh.matrixAutoUpdate = false; if (mat.transparent) mesh.renderOrder = 2; parent.add(mesh); n++;
      geos.forEach(g => g.dispose());
    }
    this.groups.clear(); return n;
  }
}

// ---------- Canvas-texture signage ----------
function canvasMat(c, { transparent = false, rough = .7, emissive = false } = {}) {
  const t = T.tex(c, { repeat: [1, 1] }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: rough, transparent, alphaTest: transparent ? .02 : 0, envMapIntensity: .4 });
  if (emissive) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = t; m.emissiveIntensity = emissive; }
  return m;
}

const THEMES = {
  light: { bg: '#f1eee7', ink: '#1f1e1b', sub: '#6e675b', rule: '#b4ab99', body: '#34312c' },
  dark: { bg: '#1c1d1f', ink: '#efebe3', sub: '#a69f92', rule: '#5b574f', body: '#d3cdc2' },
  stone: { bg: '#d8d3c8', ink: '#22211e', sub: '#615b50', rule: '#9e9686', body: '#34312c' },
};
// Exhibit label. size in metres; returns mesh (front faces +Z).
export function placard(id, { w = .5, h = .34, theme = 'light', bodyLines = 7, ppm = 1100, titleSize, showBody = true, number } = {}) {
  const ex = EX[id] || { title: id, meta: '', body: '' }, th = THEMES[theme];
  const W = Math.round(w * ppm), H = Math.round(h * ppm), c = T.makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = th.bg; g.fillRect(0, 0, W, H);
  const pad = Math.round(Math.min(W, H) * .085), u = W / 100;
  let y = pad;
  g.fillStyle = th.sub; g.font = `600 ${Math.round(u * 2.3)}px ${T.SANS}`; T.spaced(g, u * .45); g.textBaseline = 'top';
  g.fillText((ex.meta || '').toUpperCase().slice(0, 70), pad, y); y += u * 4.4;
  T.spaced(g, 0);
  const ts = titleSize || Math.round(u * 6.6);
  g.fillStyle = th.ink; g.font = `400 ${ts}px ${T.SERIF}`;
  for (const line of T.wrapText(g, ex.title, W - pad * 2)) { g.fillText(line, pad, y); y += ts * 1.08; }
  y += u * 1.6; g.fillStyle = th.rule; g.fillRect(pad, y, u * 9, Math.max(2, u * .25)); y += u * 3.4;
  if (showBody) {
    const bs = Math.round(u * 2.55); g.fillStyle = th.body; g.font = `400 ${bs}px ${T.SANS}`;
    const para = (ex.body || '').split('\n\n')[0];
    let lines = T.wrapText(g, para, W - pad * 2), maxL = Math.floor((H - y - pad - u * 4) / (bs * 1.5));
    if (lines.length > maxL) { lines = lines.slice(0, Math.max(1, maxL)); lines[lines.length - 1] = lines[lines.length - 1].replace(/\s+\S*$/, '') + ' …'; }
    for (const line of lines) { g.fillText(line, pad, y); y += bs * 1.5; }
  }
  // audio guide symbol + stop number, bottom right (icon is recognisable without reading)
  const r = u * 3.1, cx = W - pad - r, cy = H - pad - r;
  g.strokeStyle = th.ink; g.lineWidth = u * .35; g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.stroke();
  drawSpeaker(g, cx, cy, r * .62, th.ink);
  if (number != null) { g.fillStyle = th.sub; g.font = `500 ${Math.round(u * 2.6)}px ${T.SANS}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(String(number), cx - r - u * 1.6, cy); g.textAlign = 'left'; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), canvasMat(c, { rough: .55 }));
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, .012), M.blackSatin()); back.position.z = -.0065;
  const grpp = new THREE.Group(); grpp.add(back); grpp.add(m); m.userData.noBatch = true; m.castShadow = false;
  grpp.userData.placardFace = m;
  return grpp;
}
export function drawSpeaker(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - s * .9, cy - s * .32); g.lineTo(cx - s * .45, cy - s * .32); g.lineTo(cx + s * .05, cy - s * .78); g.lineTo(cx + s * .05, cy + s * .78); g.lineTo(cx - s * .45, cy + s * .32); g.lineTo(cx - s * .9, cy + s * .32); g.closePath(); g.fill();
  g.lineWidth = s * .14;
  for (const k of [.42, .78]) { g.beginPath(); g.arc(cx + s * .05, cy, s * k, -.75, .75); g.stroke(); }
  g.restore();
}
// Free-standing audio-guide marker (round plate with speaker symbol).
let markerMat;
export function audioMarker() {
  if (!markerMat) {
    const S = 256, c = T.makeCanvas(S, S), g = c.getContext('2d');
    g.fillStyle = '#efebe3'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, 6.283); g.fill();
    g.strokeStyle = '#1e1d1b'; g.lineWidth = 7; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 18, 0, 6.283); g.stroke();
    drawSpeaker(g, S / 2 + 6, S / 2, 62, '#1e1d1b');
    markerMat = canvasMat(c, { transparent: true, rough: .5, emissive: .18 });
  }
  const m = new THREE.Mesh(new THREE.CircleGeometry(.075, 40), markerMat); m.userData.noBatch = true; m.castShadow = false;
  return m;
}

// Large wall lettering (vinyl/cut-letter look). Returns plane mesh facing +Z.
export function wallText(lines, { width = 4, height = 1, color = '#efebe3', align = 'left', ppm = 260, emissive = 0 } = {}) {
  const W = Math.round(width * ppm), H = Math.round(height * ppm), c = T.makeCanvas(W, H), g = c.getContext('2d');
  g.textBaseline = 'top'; let y = 0;
  for (const L of lines) {
    const px = Math.round(L.size * ppm);
    g.font = `${L.weight || 400} ${L.italic ? 'italic ' : ''}${px}px ${L.font === 'sans' ? T.SANS : T.SERIF}`; T.spaced(g, (L.spacing || 0) * px);
    g.fillStyle = L.color || color; g.textAlign = align;
    const x = align === 'center' ? W / 2 : align === 'right' ? W : 0;
    const txt = L.upper ? L.text.toUpperCase() : L.text;
    if (L.rule) { g.fillRect(align === 'center' ? W / 2 - px * 2 : 0, y + px * .4, px * 4, Math.max(2, px * .08)); y += px * (L.gap || 1.2); continue; }
    g.fillText(txt, x, y); y += px * (L.gap || 1.25);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), canvasMat(c, { transparent: true, rough: .5, emissive }));
  m.userData.noBatch = true; m.castShadow = false; return m;
}
// Arbitrary canvas-drawn panel (maps, diagrams). draw(g, W, H)
export function canvasPanel(w, h, draw, { ppm = 400, frame = true, rough = .6, emissive = 0 } = {}) {
  const W = Math.round(w * ppm), H = Math.round(h * ppm), c = T.makeCanvas(W, H), g = c.getContext('2d');
  draw(g, W, H);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), canvasMat(c, { rough, emissive })); m.userData.noBatch = true; m.castShadow = false;
  const grp = new THREE.Group(); grp.add(m);
  if (frame) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + .02, h + .02, .02), M.blackSatin()); b.position.z = -.011; grp.add(b); }
  return grp;
}

// ---------- Museum furniture ----------
export function plinth(w, d, h, mat = M.plinthWhite()) {
  const g = new THREE.Group();
  g.add(B(w, h - .02, d, mat, 0, (h - .02) / 2 + .02, 0));
  g.add(B(w - .04, .02, d - .04, M.blackSatin(), 0, .01, 0)); // shadow-gap plinth base
  return g;
}
// Glass vitrine on plinth. Contents should be placed at y = baseH.
export function vitrine(w, d, baseH = .9, glassH = 1.0, { baseMat = M.plinthWhite(), deck = M.plinthWhite() } = {}) {
  const g = plinth(w, d, baseH, baseMat);
  g.add(B(w - .02, .012, d - .02, deck, 0, baseH + .006, 0));
  const gl = M.glass(), y = baseH + glassH / 2 + .012;
  const add = (geo, x, yy, z, ry) => { const m = new THREE.Mesh(geo, gl); m.position.set(x, yy, z); m.rotation.y = ry; m.castShadow = false; g.add(m); };
  add(new THREE.PlaneGeometry(w, glassH), 0, y, d / 2, 0); add(new THREE.PlaneGeometry(w, glassH), 0, y, -d / 2, Math.PI);
  add(new THREE.PlaneGeometry(d, glassH), w / 2, y, 0, Math.PI / 2); add(new THREE.PlaneGeometry(d, glassH), -w / 2, y, 0, -Math.PI / 2);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gl); top.rotation.x = -Math.PI / 2; top.position.y = baseH + glassH + .012; top.castShadow = false; g.add(top);
  const st = M.steel(), e = .012, yt = baseH + glassH + .012;
  for (const [x, z, ww, dd] of [[0, d / 2, w, e], [0, -d / 2, w, e], [w / 2, 0, e, d], [-w / 2, 0, e, d]]) { g.add(B(ww, e, dd, st, x, yt, z)); g.add(B(ww, e, dd, st, x, baseH + .012, z)); }
  for (const [x, z] of [[w / 2, d / 2], [-w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]]) g.add(B(e, glassH, e, st, x, y, z));
  return g;
}
export function bench(len = 2.2) {
  const g = new THREE.Group();
  g.add(RB(len, .09, .5, .02, M.leather(0x2e2a26), 0, .44, 0));
  g.add(B(len - .1, .03, .44, M.walnut(), 0, .38, 0));
  for (const s of [-1, 1]) { g.add(B(.05, .38, .42, M.darkMetal(), s * (len / 2 - .15), .19, 0)); }
  return g;
}
export function stanchions(points) { // rope barrier between posts
  const g = new THREE.Group();
  for (const [x, z] of points) {
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.16, .17, .02, 24), M.darkMetal()).translateX(x).translateZ(z).translateY(.01));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .92, 12), M.brass()).translateX(x).translateZ(z).translateY(.47));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), M.brass()).translateX(x).translateZ(z).translateY(.95));
  }
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1];
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax, .88, az), new THREE.Vector3((ax + bx) / 2, .74, (az + bz) / 2), new THREE.Vector3(bx, .88, bz));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .018, 8), M.fabric(0x5a1f1f, .8)));
  }
  return g;
}
export function contactShadow(r = .5, sx = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2 * sx, r * 2), M.cshadow()); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.userData.noCast = true; return m;
}
// Ceiling light fixture aimed at target (track head).
export function trackHead(pos, target, ceilY) {
  const g = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(target, pos).normalize();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .16, 16), M.blackSatin());
  body.position.copy(pos); body.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); g.add(body);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(.038, 16), M.emissive(0xfff1dc, 3));
  lens.position.copy(pos).addScaledVector(dir, .081); lens.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir); lens.userData.noCast = true; g.add(lens);
  const stemLen = Math.max(.02, ceilY - pos.y - .02);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, stemLen, 6), M.blackSatin()); stem.position.set(pos.x, pos.y + stemLen / 2, pos.z); g.add(stem);
  return g;
}
