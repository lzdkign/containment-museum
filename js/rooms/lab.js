// Level 2 · The Play Lab: suit-up room, airlock, and a working training lab with missions + free play.
import * as THREE from 'three';
import { lectern, B, RB, M, T, figure, wallText, prop } from '../common.js';
import { bench } from '../builders.js';
import { world } from '../world.js';
import { ICON } from '../icons.js';
import { buildExp } from './labexp.js';

// ---------------- symbols on transparent canvases (exact hazard marks) ----------------
const TAU = Math.PI * 2;
function trefoilT(g, cx, cy, R, col) { // three blades (60° each) + centre circle
  g.fillStyle = col; const r = R * .18;
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  for (let k = 0; k < 3; k++) { const mid = -Math.PI / 2 + k * TAU / 3, a0 = mid - Math.PI / 6, a1 = mid + Math.PI / 6; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.arc(cx, cy, r * 1.5, a1, a0, true); g.closePath(); g.fill(); }
}
function skullT(g, cx, cy, s, col, bg) {
  g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
  g.lineWidth = s * .16;
  for (const [x0, y0, x1, y1] of [[-.85, .25, .85, 1.0], [.85, .25, -.85, 1.0]]) { g.beginPath(); g.moveTo(cx + x0 * s, cy + y0 * s); g.lineTo(cx + x1 * s, cy + y1 * s); g.stroke(); }
  for (const [x, y] of [[-.85, .25], [.85, .25], [-.85, 1.0], [.85, 1.0]]) { g.beginPath(); g.arc(cx + x * s - s * .04, cy + y * s - s * .05, s * .1, 0, TAU); g.arc(cx + x * s + s * .04, cy + y * s + s * .05, s * .1, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(cx, cy - s * .2, s * .55, s * .5, 0, 0, TAU); g.fill(); g.fillRect(cx - s * .3, cy, s * .6, s * .38);
  g.fillStyle = bg; for (const x of [-.22, .22]) { g.beginPath(); g.arc(cx + x * s, cy - s * .2, s * .14, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(cx, cy - s * .02); g.lineTo(cx - s * .06, cy + s * .1); g.lineTo(cx + s * .06, cy + s * .1); g.fill();
}
function bioT(g, cx, cy, R, col) {
  const S = Math.ceil(R * 2.4), c = T.makeCanvas(S, S), k = c.getContext('2d'), u = R / 26, c0 = S / 2;
  const P = (d, i) => [c0 + Math.cos(-Math.PI / 2 + i * TAU / 3) * d * u, c0 + Math.sin(-Math.PI / 2 + i * TAU / 3) * d * u];
  k.fillStyle = col; for (let i = 0; i < 3; i++) { const [x, y] = P(11, i); k.beginPath(); k.arc(x, y, 15 * u, 0, TAU); k.fill(); }
  k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) { const [x, y] = P(15, i); k.beginPath(); k.arc(x, y, 10.5 * u, 0, TAU); k.fill(); }
  k.globalCompositeOperation = 'source-over'; k.strokeStyle = col; k.lineWidth = 3 * u; k.beginPath(); k.arc(c0, c0, 12.5 * u, 0, TAU); k.stroke();
  k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(c0, c0, 3 * u, 0, TAU); k.fill();
  for (let i = 0; i < 3; i++) { k.save(); k.translate(c0, c0); k.rotate(i * TAU / 3); k.fillRect(-.5 * u, 0, u, 7 * u); k.restore(); }
  for (let i = 0; i < 3; i++) { k.save(); k.translate(c0, c0); k.rotate(Math.PI / 3 + i * TAU / 3 + Math.PI); k.fillRect(-.8 * u, 10.5 * u, 1.6 * u, 4.5 * u); k.restore(); }
  g.drawImage(c, cx - S / 2, cy - S / 2 + R * .08);
}
export const BARREL = {
  general: { color: 0xf2c21b, label: 'General', sym: null, vapor: 0xf4f1e6 },
  toxic: { color: 0x1a1a1a, label: 'Toxic', sym: 'skull', fg: '#ffffff', vapor: 0x9fb39a },
  nuclear: { color: 0xf2c21b, label: 'Nuclear', sym: 'trefoil', fg: '#111111', vapor: 0xb8ffc8 },
  bio: { color: 0xc42a22, label: 'Biohazard', sym: 'bio', fg: '#ffffff', vapor: 0xffc2c2 },
};
function decalCanvas(type) {
  const t = BARREL[type], W = 256, H = 256, c = T.makeCanvas(W, H), g = c.getContext('2d');
  if (t.sym === 'trefoil') trefoilT(g, W / 2, H / 2, W * .4, t.fg);
  else if (t.sym === 'skull') skullT(g, W / 2, H / 2 - 6, W * .3, t.fg, '#' + new THREE.Color(t.color).getHexString());
  else if (t.sym === 'bio') bioT(g, W / 2, H / 2, W * .38, t.fg);
  return c;
}
const mats = {};
function barrelMat(type) { return mats['b' + type] || (mats['b' + type] = new THREE.MeshPhysicalMaterial({ color: BARREL[type].color, roughness: .42, metalness: .45, clearcoat: .5, clearcoatRoughness: .3 })); }
function decalMat(type) {
  if (mats['d' + type]) return mats['d' + type];
  const t = new THREE.CanvasTexture(decalCanvas(type)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (mats['d' + type] = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
}
export function barrel(type, { noBatch = false } = {}) {
  const g = new THREE.Group(), r = .29, h = .88, m = barrelMat(type);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), m)); g.children[0].position.y = h / 2;
  for (const y of [.03, h * .33, h * .67, h - .03]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r + .006, .012, 6, 32), m); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(r - .02, r - .02, .012, 32), m); lid.position.y = h + .004; g.add(lid);
  const bung = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .02, 12), M.darkMetal()); bung.position.set(.14, h + .014, .05); g.add(bung);
  if (BARREL[type].sym) for (const th of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r + .004, r + .004, .4, 24, 1, true, th - .5, 1.0), decalMat(type)); d.position.y = h * .5; g.add(d); }
  if (noBatch) g.traverse(o => { if (o.isMesh) o.userData.noBatch = true; });
  return g;
}
function blackContainer() { // special black containers with yellow caps
  const g = new THREE.Group();
  g.add(RB(.34, .44, .24, .03, M.paint(0x161616, .45, .1), 0, .22, 0));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .05, 18), M.paint(0xf2c21b, .4))); g.children[1].position.set(.08, .465, 0);
  g.add(RB(.14, .04, .05, .015, M.paint(0x161616, .45, .1), -.07, .46, 0));
  return g;
}
function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function iconCanvas(name, size, fg, bg, ring) {
  const c = T.makeCanvas(size, size), g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(size / 2, size / 2, size / 2 - 3, 0, TAU); g.fill(); }
  if (ring) { g.strokeStyle = ring; g.lineWidth = size * .05; g.beginPath(); g.arc(size / 2, size / 2, size / 2 - size * .05, 0, TAU); g.stroke(); }
  const svg = ICON[name]; const src = (svg.includes('xmlns') ? svg : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/currentColor/g, fg).replace('<svg ', `<svg width="${size}" height="${size}" `);
  const img = new Image(); img.onload = () => { g.drawImage(img, size * .22, size * .22, size * .56, size * .56); c.__t && (c.__t.needsUpdate = true); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  return c;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Shared references for the controller
export const LabWorld = { ready: false };

// ---------------- Lobby elevator (Level 2) ----------------
export function elevatorLobby(ctx) {
  const x = 8.84, z = -14.6, g = new THREE.Group();
  const steel = M.steel();
  g.add(B(1.9, 2.75, .06, M.paint(0x2a2b2d, .4, .3), 0, 1.375, -.03));
  for (const s of [-1, 1]) g.add(B(.66, 2.3, .03, steel, s * .335, 1.15, .005));
  g.add(B(.006, 2.3, .035, M.darkMetal(), 0, 1.15, .01));
  const ind = wallText([{ text: '2  ▲  PLAY LAB', size: .1, font: 'sans', weight: 600, spacing: .12 }], { width: 1.3, height: .14, color: '#ffd9a0', align: 'center' }); ind.position.set(0, 2.52, .012); g.add(ind);
  const btn = new THREE.Mesh(new THREE.CircleGeometry(.075, 32), new THREE.MeshBasicMaterial({ map: canvasTex(iconCanvas('elevator', 128, '#1d1c1a', '#ffd9a0')), toneMapped: false }));
  btn.material.map.image.__t = btn.material.map; btn.position.set(.98, 1.2, .012); btn.userData.noBatch = true;
  const plate = B(.22, .4, .02, steel, .98, 1.2, 0); g.add(plate); g.add(btn);
  g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; ctx.add(g); g.updateMatrixWorld(true);
  const sign = wallText([{ text: 'THE PLAY LAB', size: .17, font: 'sans', weight: 600, spacing: .2 }, { text: 'Upstairs · be a hazmat technician', size: .085, font: 'sans', weight: 400, gap: .5 }], { width: 2.2, height: .42, color: '#3d3a34', align: 'center' });
  sign.position.set(x - .01, 3.15, z); sign.rotation.y = -Math.PI / 2; ctx.add(sign);
  const box = new THREE.Box3().setFromObject(g).expandByScalar(.08);
  world.buttons.push({ room: 'lobby', box, kind: 'elevator', id: 'up', action: () => LabWorld.ctl && LabWorld.ctl.elevatorUp() });
  ctx.light({ pos: [x - 1.6, ctx.room.h - .5, z], target: [x, 1.6, z], angle: .45, intensity: 1.0 });
  ctx.collider(x - .1, z - 1, x, z + 1);
}

// ---------------- Lab room ----------------
export default function build(ctx) {
  const h = ctx.room.h, X0 = 47, X1 = 63, steel = M.steel(), white = M.paint(0xf1f0ec, .5), epoxy = M.paint(0x1d1f20, .35, .1), panel = M.paint(0xdedbd3, .55);
  const L = LabWorld; L.root = ctx.root;
  // ceiling light panels
  const lp = M.emissive(0xffffff, 1.3);
  for (let x = 49.5; x < 62; x += 3.2) for (let z = -2.5; z > -19; z -= 3.4) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), lp); p.rotation.x = Math.PI / 2; p.position.set(x, h - .01, z); ctx.add(p); }
  for (const [x, z] of [[51, -12], [55, -12], [59, -12], [51, -17], [55, -17], [59, -16]]) ctx.light({ pos: [x, h - .3, z + .4], target: [x, 0, z], angle: .7, intensity: .9, fixture: false });
  ctx.light({ pos: [50, h - .3, -2.5], target: [48, 1, -3.2], angle: .6, intensity: 1.0, fixture: false });

  // ---- partition with airlock chamber (x 54.5..57.5, z -5..-7.5) ----
  const AX0 = 54.5, AX1 = 57.5, AZ0 = -5, AZ1 = -7.5, glassDark = new THREE.MeshPhysicalMaterial({ color: 0x9fb6c2, roughness: .08, metalness: .1, transmission: 0, transparent: true, opacity: .55 });
  for (const [a, b] of [[X0, AX0], [AX1, X1]]) {
    ctx.add(B(b - a, h, AZ0 - AZ1, panel, (a + b) / 2, h / 2, (AZ0 + AZ1) / 2));
    for (const zf of [AZ0 + .005, AZ1 - .005]) { const gl = B(b - a - .6, 1.0, .01, glassDark, (a + b) / 2, 1.75, zf); ctx.add(gl); }
    ctx.collider(a, AZ1, b, AZ0);
  }
  ctx.add(B(AX1 - AX0, h - 2.55, .3, panel, (AX0 + AX1) / 2, 2.55 + (h - 2.55) / 2, AZ0 - .15));
  ctx.add(B(AX1 - AX0, h - 2.55, .3, panel, (AX0 + AX1) / 2, 2.55 + (h - 2.55) / 2, AZ1 + .15));
  const grate = new THREE.Mesh(new THREE.PlaneGeometry(AX1 - AX0, AZ0 - AZ1), M.paint(0x3a3d40, .6, .5)); grate.rotation.x = -Math.PI / 2; grate.position.set((AX0 + AX1) / 2, .003, (AZ0 + AZ1) / 2); ctx.add(grate);
  for (const x of [AX0 + .02, AX1 - .02]) for (const y of [.8, 1.4, 2.0]) for (const z of [-5.7, -6.8]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .04, 12), steel); n.rotation.z = Math.PI / 2; n.position.set(x, y, z); ctx.add(n); }
  const chamberLight = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .3), M.emissive(0xdff3ff, 1.6)); chamberLight.rotation.x = Math.PI / 2; chamberLight.position.set(56, 2.54, -6.25); ctx.add(chamberLight);
  // sliding doors (dynamic)
  const doorMat = new THREE.MeshPhysicalMaterial({ color: 0xcfe3ea, roughness: .05, transparent: true, opacity: .38, metalness: 0 });
  const mkDoor = (z) => {
    const leaves = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      const fr = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.5, .05), steel); fr.scale.set(1, 1, 1);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.3, .02), doorMat);
      g.add(gl); for (const [w, hh, x, y] of [[1.32, .1, 0, 1.2], [1.32, .1, 0, -1.2], [.08, 2.5, .62, 0], [.08, 2.5, -.62, 0]]) g.add(B(w, hh, .06, steel, x, y, 0));
      g.position.set(56 + s * .66, 1.25, z); ctx.root.add(g); leaves.push({ g, s, x0: 56 + s * .66 });
    }
    const col = { x0: AX0, z0: z - .08, x1: AX1, z1: z + .08 }; world.colliders.push(col);
    return { leaves, col, open: 0, target: 0 };
  };
  L.outer = mkDoor(AZ0); L.inner = mkDoor(AZ1);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff3b2f, emissiveIntensity: 2 });
  for (const z of [AZ0 + .02, AZ1 - .02]) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 10), lampMat); lamp.position.set(56, 2.75, z); lamp.userData.noBatch = true; ctx.add(lamp); }
  L.lampMat = lampMat;
  const al = wallText([{ text: 'AIRLOCK', size: .16, font: 'sans', weight: 600, spacing: .25 }], { width: 1.6, height: .2, color: '#2c2a26', align: 'center' }); al.position.set(56, 3.05, AZ0 + .01); ctx.add(al);
  const t1 = wallText([{ text: 'THE PLAY LAB', size: .3, font: 'sans', weight: 600, spacing: .22 }, { text: 'Level 2 · Hazmat technician training', size: .11, font: 'sans', weight: 400, gap: .5 }], { width: 4.6, height: .62, color: '#2c2a26', align: 'center' });
  t1.position.set(50.8, 3.25, AZ0 + .01); ctx.add(t1);

  // ---- changing zone ----
  // elevator (south wall)
  { const g = new THREE.Group(); g.add(B(1.9, 2.75, .06, M.paint(0x2a2b2d, .4, .3), 0, 1.375, -.03)); for (const s of [-1, 1]) g.add(B(.66, 2.3, .03, steel, s * .335, 1.15, .005));
    const ind = wallText([{ text: '1  ▼  MUSEUM', size: .1, font: 'sans', weight: 600, spacing: .12 }], { width: 1.3, height: .14, color: '#ffd9a0', align: 'center' }); ind.position.set(0, 2.52, .012); g.add(ind);
    g.position.set(50, 0, -.12); g.rotation.y = Math.PI; ctx.add(g);
    g.updateMatrixWorld(true); world.buttons.push({ room: 'lab', box: new THREE.Box3().setFromObject(g).expandByScalar(.06), kind: 'elevator', id: 'down', action: () => L.ctl && L.ctl.elevatorDown() }); }
  // suit rack (west wall): two suits on stands + hooks
  const suitMat = M.coated(0xf2c21b, .4);
  for (const [z, i] of [[-2.4, 0], [-3.7, 1]]) {
    const f = figure({ suit: suitMat, inflate: 1.14, gloves: M.rubber(0x1c1c1c, .5), gauntlet: true, boots: M.rubber(0x1c1c1c, .6), tallBoots: true, head: ['visorHood'], gearOpts: { hoodMat: suitMat } });
    f.position.set(47.75, 0, z); f.rotation.y = Math.PI / 2; ctx.add(f);
    ctx.add(B(.3, .04, .3, M.darkMetal(), 47.75, .02, z));
  }
  ctx.add(B(.04, .04, 2.6, steel, 47.45, 2.05, -3.05));
  ctx.collider(47, -4.3, 48.2, -1.8);
  const suitBox = new THREE.Box3(V(47.2, 0, -4.3), V(48.3, 2.0, -1.8));
  world.buttons.push({ room: 'lab', box: suitBox, kind: 'suit', id: 'suit', action: () => L.ctl && L.ctl.suitUp() });
  const sp = new THREE.Mesh(new THREE.CircleGeometry(.5, 40), new THREE.MeshBasicMaterial({ map: canvasTex(iconCanvas('suit', 256, '#1d1c1a', '#f2c21b')), transparent: true })); sp.material.map.image.__t = sp.material.map;
  sp.rotation.x = -Math.PI / 2; sp.position.set(48.9, .005, -3.05); sp.userData.noBatch = true; ctx.add(sp);
  ctx.light({ pos: [49.6, h - .3, -3.05], target: [47.8, 1.2, -3.05], angle: .45, intensity: 1.4 });
  // lockers (east wall)
  for (let i = 0; i < 6; i++) { const z = -.9 - i * .6; ctx.add(B(.5, 1.9, .56, M.paint(0x8fa6b0, .45, .3), 62.65, .95, z)); ctx.add(B(.01, .1, .3, M.darkMetal(), 62.39, 1.55, z)); ctx.add(B(.01, .02, .04, steel, 62.39, 1.05, z + .2)); }
  ctx.collider(62.35, -4.5, 63, -.6);
  { const b = bench(2.0); b.position.set(61.3, 0, -2.6); b.rotation.y = Math.PI / 2; ctx.add(b); ctx.collider(61, -3.6, 61.6, -1.6); }
  lectern(ctx, 'lab_intro', 52.6, -3.6, 0, { number: 1 });
  ctx.stop('lab_intro', 50, -1.7, 50.6, 1.4, -5);

  // ---- main lab ----
  // mission board on the partition (faces north into the lab)
  { const W = 2.2, H = 1.24, c = T.makeCanvas(880, 496), tex = canvasTex(c);
    const g = new THREE.Group(); g.add(B(W + .08, H + .08, .06, M.blackSatin(), 0, 0, -.03));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.userData.noBatch = true; scr.position.z = .002; g.add(scr);
    g.position.set(50.8, 1.9, AZ1 - .02); g.rotation.y = Math.PI; ctx.add(g); g.updateMatrixWorld(true);
    L.board = { c, tex, W, H, g };
    const tiles = ['sort', 'spill', 'mix', 'geiger', 'free', 'exp'];
    tiles.forEach((id, i) => { const u = (i + .5) / 6, lx = (u - .5) * W; const p = new THREE.Vector3(lx, -.1, .01).applyMatrix4(g.matrixWorld);
      world.buttons.push({ room: 'lab', box: new THREE.Box3().setFromCenterAndSize(p, V(.45, .55, .45)), kind: 'mission', id, action: () => L.ctl && L.ctl.start(id) }); });
  }
  // mixing bench + fume hood (west wall)
  ctx.add(B(.9, .88, 5.2, white, 47.6, .44, -12.1)); ctx.add(B(.96, .04, 5.3, epoxy, 47.62, .9, -12.1));
  ctx.collider(47, -14.8, 48.15, -9.4);
  { const hood = new THREE.Group(); hood.add(B(.9, 1.5, 1.9, white, 0, .75, 0)); hood.add(B(.02, 1.0, 1.7, glassDark, .46, .72, 0)); hood.add(B(.85, .04, 1.8, M.emissive(0xeef8ff, 1.2), 0, 1.4, 0));
    hood.position.set(47.6, .92, -10.4); ctx.add(hood); for (let i = 0; i < 4; i++) ctx.add(prop('bleach_bottle', 47.4, .92, -9.9 - i * .32, i, .8)); }
  // bench shelf with bottles (tappable)
  ctx.add(B(.3, .03, 2.6, steel, 47.35, 1.35, -13.1)); for (const z of [-11.85, -14.35]) ctx.add(B(.03, .45, .03, steel, 47.35, 1.13, z));
  const CHEM = [{ id: 'blue', c: 0x2f6fd6 }, { id: 'yellow', c: 0xf2cb1d }, { id: 'red', c: 0xd8352a }, { id: 'clear', c: 0xdfeef2 }, { id: 'white', c: 0xf4f4f0 }, { id: 'glow', c: 0x7dff9e }];
  L.chem = {};
  CHEM.forEach((ch, i) => {
    const z = -11.85 - i * .48, g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .26, 24), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transparent: true, opacity: .35 }));
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .18, 24), new THREE.MeshStandardMaterial({ color: ch.c, emissive: ch.id === 'glow' ? 0x3dff7a : 0x000000, emissiveIntensity: ch.id === 'glow' ? .8 : 0, roughness: .2, transparent: true, opacity: .9 }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .05, 16), M.blackSatin());
    glass.position.y = .13; liq.position.y = .1; cap.position.y = .285; g.add(liq); g.add(glass); g.add(cap);
    g.traverse(o => { if (o.isMesh) o.userData.noBatch = true; });
    g.position.set(47.58, .92, z); ctx.root.add(g); L.chem[ch.id] = { g, liq, color: ch.c };
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(47.44, .9, z - .2), V(47.74, 1.3, z + .2)), kind: 'chem', id: ch.id, action: () => L.ctl && L.ctl.chem(ch.id) });
  });
  // beaker for mixing
  { const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(.13, .12, .3, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, transparent: true, opacity: .3, side: THREE.DoubleSide }));
    const liqM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .15, transparent: true, opacity: .85, emissive: 0x000000 });
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(.115, .11, 1, 32), liqM); liq.scale.y = .001; liq.position.y = .005;
    glass.position.y = .15; g.add(liq); g.add(glass); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .02, 32), steel));
    g.traverse(o => { if (o.isMesh) o.userData.noBatch = true; });
    g.position.set(47.94, .92, -12.55); ctx.root.add(g); L.beaker = { g, liq, liqM };
  }
  // target monitor above bench
  { const c = T.makeCanvas(512, 288), tex = canvasTex(c), g = new THREE.Group();
    g.add(B(1.02, .6, .05, M.blackSatin(), 0, 0, -.025)); const s = new THREE.Mesh(new THREE.PlaneGeometry(.96, .54), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); s.userData.noBatch = true; s.position.z = .002; g.add(s);
    g.position.set(47.17, 1.98, -13.1); g.rotation.y = Math.PI / 2; ctx.add(g); L.target = { c, tex }; }
  ctx.stop('lab_mix', 50.8, -12.4, 47.9, 1.25, -12.6);
  ctx.light({ pos: [49.4, h - .3, -12.6], target: [47.8, .95, -12.6], angle: .5, intensity: 1.4 });

  // spill station
  { const pm = new THREE.MeshStandardMaterial({ color: 0x9be36a, roughness: .05, metalness: .1, transparent: true, opacity: .8, emissive: 0x2a5a10, emissiveIntensity: .3, polygonOffset: true, polygonOffsetFactor: -2 });
    const sh = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = .75 * (1 + .18 * Math.sin(a * 3) + .1 * Math.cos(a * 5)); i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const p = new THREE.Mesh(new THREE.ShapeGeometry(sh), pm); p.rotation.x = -Math.PI / 2; p.position.set(53, .006, -11.8); ctx.root.add(p);
    const jug = prop('plastic_jerrycan', 53.7, 0, -11.2, 2.2, 1); jug.rotation.z = Math.PI / 2.2; jug.position.y = .15; ctx.add(jug);
    const cones = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, cg = new THREE.Group(); const cm = M.paint(0xff6a1a, .5); cg.add(new THREE.Mesh(new THREE.ConeGeometry(.14, .46, 20), cm)); cg.children[0].position.y = .25; cg.add(B(.34, .03, .34, cm, 0, .015, 0)); const band = new THREE.Mesh(new THREE.CylinderGeometry(.085, .1, .07, 20), M.paint(0xf6f6f2, .4)); band.position.y = .27; cg.add(band);
      cg.position.set(53 + Math.cos(a) * 1.15, 0, -11.8 + Math.sin(a) * 1.15); cg.visible = false; cg.traverse(o => { if (o.isMesh) o.userData.noBatch = true; }); ctx.root.add(cg); cones.push(cg); }
    // cart with cone stack, bottles, pads
    ctx.add(B(.9, .04, .5, steel, 55.2, .82, -10.2)); ctx.add(B(.9, .04, .5, steel, 55.2, .3, -10.2)); for (const [dx, dz] of [[-.42, -.22], [.42, -.22], [-.42, .22], [.42, .22]]) ctx.add(B(.03, .82, .03, steel, 55.2 + dx, .41, -10.2 + dz));
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.14, .46, 20), M.paint(0xff6a1a, .5)); c.position.set(54.95, .55 + i * .06, -10.2); ctx.add(c); }
    const sb = [{ id: 'blue', c: 0x2f6fd6 }, { id: 'red', c: 0xd8352a }, { id: 'green', c: 0x44b04a }];
    sb.forEach((b, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .24, 18), M.paint(b.c, .35)); m.position.set(55.25 + i * .14, .96, -10.25); ctx.add(m); const cp = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .04, 14), M.paint(0xf6f6f2, .4)); cp.position.set(55.25 + i * .14, 1.1, -10.25); ctx.add(cp); });
    ctx.add(B(.3, .1, .3, M.paint(0xf6f6f2, .8), 55.4, .37, -10.2));
    ctx.collider(54.7, -10.5, 55.7, -9.9);
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(54.7, .3, -10.5), V(55.7, 1.2, -9.9)), kind: 'cart', id: 'cart', action: () => L.ctl && L.ctl.cart() });
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(52.1, 0, -12.7), V(53.9, .2, -10.9)), kind: 'spill', id: 'spill', action: () => L.ctl && L.ctl.spillTap() });
    L.spill = { p, pm, cones };
    const fizz = new THREE.Group(); fizz.position.set(53, 0, -11.8); ctx.root.add(fizz); L.spill.fizz = fizz;
  }
  ctx.stop('lab_spill', 53, -9.3, 53, .2, -11.8);

  // geiger crates (three wooden-look sample crates)
  L.crates = [];
  for (const [i, x] of [[0, 50.6], [1, 53], [2, 55.4]]) {
    const g = new THREE.Group(); g.add(RB(.7, .55, .55, .02, M.oak(), 0, .38, 0)); g.add(B(.74, .1, .6, M.darkMetal(), 0, .05, 0));
    const lab = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), new THREE.MeshBasicMaterial({ map: canvasTex(iconCanvas('geiger', 128, '#1d1c1a', '#f6f3ea')), toneMapped: true }));
    lab.material.map.image.__t = lab.material.map; lab.position.set(0, .4, .282); lab.userData.noBatch = true; g.add(lab);
    g.position.set(x, 0, -17.2); ctx.add(g); ctx.collider(x - .38, -17.52, x + .38, -16.88);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.5, .56, 40), new THREE.MeshBasicMaterial({ color: 0x46ff7a, transparent: true, opacity: 0 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .007, -17.2); ctx.root.add(ring);
    L.crates.push({ x, z: -17.2, ring });
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(x - .4, 0, -17.55), V(x + .4, .75, -16.85)), kind: 'crate', id: String(i), action: () => L.ctl && L.ctl.crate(i) });
  }
  ctx.stop('lab_geiger', 53, -14.6, 53, .5, -17.2);
  // lead storage box
  ctx.add(RB(.8, .5, .6, .03, M.lead(), 57.4, .25, -17.2)); ctx.add(wallText([{ text: 'Pb', size: .16, font: 'sans', weight: 700 }], { width: .3, height: .2, color: '#e8e4dc', align: 'center' })).position.set(57.4, .3, -16.89);

  // barrel sorting: pallet with 4 barrels to sort + 4 zones along the east wall
  ctx.add(B(1.3, .12, 1.3, M.oak(), 58.6, .06, -9.6));
  const order = ['toxic', 'nuclear', 'bio', 'general'];
  L.barrels = order.map((type, i) => { const b = barrel(type, { noBatch: true }); const home = V(58.6 + (i % 2 ? .32 : -.32), .12, -9.6 + (i < 2 ? -.32 : .32)); b.position.copy(home); ctx.root.add(b); return { type, g: b, home, placed: false }; });
  L.barrels.forEach((b, i) => world.buttons.push({ room: 'lab', box: new THREE.Box3(), kind: 'barrel', id: String(i), dyn: b, action: () => L.ctl && L.ctl.barrel(i) }));
  const zoneTypes = ['general', 'toxic', 'nuclear', 'bio'], zs = [-11.2, -13.6, -16.0, -18.4];
  L.zones = zoneTypes.map((type, i) => {
    const z = zs[i], x = 61.7, col = '#' + new THREE.Color(BARREL[type].color).getHexString();
    const c = T.makeCanvas(256, 256), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.0)';
    g.lineWidth = 14; g.strokeStyle = type === 'toxic' ? '#f2f2ee' : '#1a1a1a'; g.strokeRect(10, 10, 236, 236); g.drawImage(decalCanvas(type), 28, 28, 200, 200);
    if (type === 'general') { g.fillStyle = '#1a1a1a'; g.font = '700 150px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('!', 128, 182); }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: .5 })); sign.position.set(62.92, 2.15, z); sign.rotation.y = -Math.PI / 2; sign.userData.noBatch = true; ctx.add(sign);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshStandardMaterial({ map: canvasTex(c), roughness: .7, transparent: true, opacity: .85, polygonOffset: true, polygonOffsetFactor: -2 }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(x, .004, z); fl.userData.noBatch = true; ctx.add(fl);
    // example barrels at the back of each zone (+ vapour)
    for (const dz of [-.4, .4]) { const b = barrel(type); b.position.set(62.55, 0, z + dz); ctx.add(b); }
    ctx.collider(62.2, z - .75, 63, z + .75);
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(60.85, 0, z - .85), V(63, 2.6, z + .85)), kind: 'zone', id: type, action: () => L.ctl && L.ctl.zone(type) });
    return { type, x, z, slot: V(61.5, 0, z) };
  });
  ctx.stop('lab_sort', 58.3, -12.2, 61.6, .8, -14.6);
  ctx.light({ pos: [60.4, h - .3, -12.6], target: [62.4, .8, -12.6], angle: .55, intensity: .75 });
  ctx.light({ pos: [60.4, h - .3, -17.2], target: [62.4, .8, -17.2], angle: .55, intensity: .75 });

  // north wall: research benches with glassware + live monitors; special containers rack
  ctx.add(B(8.6, .88, .8, white, 52, .44, -19.5)); ctx.add(B(8.7, .04, .86, epoxy, 52, .9, -19.5)); ctx.collider(47.6, -20, 56.4, -19.05);
  ctx.add(B(8.6, .03, .32, steel, 52, 1.6, -19.8));
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transparent: true, opacity: .32 });
  const liqCols = [0x5fb8ff, 0xf2cb1d, 0x7dff9e, 0xff8ab5, 0xffffff];
  for (let i = 0; i < 14; i++) {
    const x = 48.2 + i * .6, kind = i % 3;
    const lm = M.paint(liqCols[i % liqCols.length], .2);
    if (kind === 0) { const f = new THREE.Mesh(new THREE.LatheGeometry([V(.001, 0), V(.09, 0), V(.1, .04), V(.06, .14), V(.025, .2), V(.025, .27)].map(v => new THREE.Vector2(v.x, v.y)), 20), glassM); f.position.set(x, .92, -19.4); ctx.add(f); const l = new THREE.Mesh(new THREE.CylinderGeometry(.05, .09, .08, 20), lm); l.position.set(x, .96, -19.4); ctx.add(l); }
    else if (kind === 1) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .16, 20, 1, true), glassM); b.position.set(x, 1.0, -19.35); ctx.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .08, 20), lm); l.position.set(x, .96, -19.35); ctx.add(l); }
    else { ctx.add(B(.3, .03, .1, steel, x, .97, -19.5)); for (let k = 0; k < 4; k++) { const tt = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .14, 10), glassM); tt.position.set(x - .1 + k * .066, 1.02, -19.5); ctx.add(tt); const tl = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .06, 10), lm); tl.position.set(x - .1 + k * .066, .99, -19.5); ctx.add(tl); } }
    if (i % 4 === 1) { ctx.add(prop('medical_box', x, 1.62, -19.8, 0, .6)); }
  }
  L.monitors = [];
  for (const x of [49.2, 52, 54.8]) { const c = T.makeCanvas(384, 224), tex = canvasTex(c), g = new THREE.Group(); g.add(B(.8, .48, .04, M.blackSatin(), 0, 0, -.02)); const s = new THREE.Mesh(new THREE.PlaneGeometry(.76, .44), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); s.userData.noBatch = true; s.position.z = .001; g.add(s); g.position.set(x, 2.25, -19.9); ctx.add(g); L.monitors.push({ c, tex, seed: x }); }
  for (let i = 0; i < 8; i++) { const bc = blackContainer(); bc.position.set(57.6 + (i % 4) * .42, (i < 4 ? 0 : .52), -19.55); ctx.add(bc); }
  ctx.add(B(1.8, .03, .4, steel, 58.25, .5, -19.55)); ctx.collider(57.3, -20, 59.3, -19.2);
  for (let i = 0; i < 3; i++) { const b = barrel(['toxic', 'nuclear', 'bio'][i]); b.position.set(60.2 + i * .65, 0, -19.4); ctx.add(b); } ctx.collider(59.8, -20, 62, -19);
  // floor walkway marking + hazard stripes at the airlock exit
  const st = (() => { const c = T.makeCanvas(256, 64), g = c.getContext('2d'); g.fillStyle = '#f2c21b'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1d1c1a'; for (let x = -64; x < 320; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 64); g.lineTo(x + 64, 0); g.lineTo(x + 32, 0); g.fill(); } const t = canvasTex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); return t; })();
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(3, .18), new THREE.MeshStandardMaterial({ map: st, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 })); sm.rotation.x = -Math.PI / 2; sm.position.set(56, .004, -8.0); ctx.add(sm);

  // vapour emitters (one Points system, per-vertex tint)
  const emitters = [];
  L.zones.forEach(zn => { for (const dz of [-.4, .4]) emitters.push({ x: 62.55, y: .9, z: zn.z + dz, c: new THREE.Color(BARREL[zn.type].vapor) }); });
  for (let i = 0; i < 3; i++) emitters.push({ x: 60.2 + i * .65, y: .9, z: -19.4, c: new THREE.Color(BARREL[['toxic', 'nuclear', 'bio'][i]].vapor) });
  emitters.push({ x: 47.6, y: 1.2, z: -10.4, c: new THREE.Color(0xe8f6ff) });
  const per = 9, N = emitters.length * per, pos = new Float32Array(N * 3), colA = new Float32Array(N * 3), life = new Float32Array(N);
  for (let i = 0; i < N; i++) { const e = emitters[Math.floor(i / per)]; life[i] = Math.random(); colA.set([e.c.r, e.c.g, e.c.b], i * 3); }
  const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); vg.setAttribute('color', new THREE.BufferAttribute(colA, 3));
  const pc = T.makeCanvas(64, 64), px = pc.getContext('2d'), gr = px.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = gr; px.fillRect(0, 0, 64, 64);
  const vm = new THREE.PointsMaterial({ size: .32, map: new THREE.CanvasTexture(pc), vertexColors: true, transparent: true, opacity: .42, depthWrite: false });
  const pts = new THREE.Points(vg, vm); pts.frustumCulled = false; ctx.root.add(pts);
  world.tickers.push({ room: 'lab', every: 0, acc: 0, fn: (t) => {
    const dt = Math.min(.05, t - (L._vt || t)); L._vt = t;
    for (let i = 0; i < N; i++) { const e = emitters[Math.floor(i / per)]; life[i] += dt * .25; if (life[i] > 1) life[i] -= 1; const k = life[i], s = i * 7.13;
      pos[i * 3] = e.x + Math.sin(s + k * 3) * .08 * (1 + k * 2); pos[i * 3 + 1] = e.y + k * 1.1; pos[i * 3 + 2] = e.z + Math.cos(s * 1.3 + k * 2.5) * .08 * (1 + k * 2); }
    vg.attributes.position.needsUpdate = true;
    // monitors
    if (!L._mt || t - L._mt > .1) { L._mt = t; for (const m of L.monitors) { const g = m.c.getContext('2d'), W = m.c.width, H = m.c.height; g.fillStyle = '#071318'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(120,200,255,.15)'; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      g.strokeStyle = '#6fd3ff'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, H * .55 + Math.sin(x * .04 + t * 2 + m.seed) * H * .15 + Math.sin(x * .13 - t * 3) * H * .05); g.stroke();
      g.fillStyle = '#7dffb8'; g.font = '600 22px Inter, sans-serif'; g.fillText(['SAMPLE ANALYSIS', 'AIR QUALITY', 'TEMPERATURE'][L.monitors.indexOf(m)], 14, 30); g.fillText((20 + Math.sin(t + m.seed) * 2).toFixed(1), W - 80, 30); m.tex.needsUpdate = true; } }
  } });
  buildExp(ctx, L);
  L.ready = true;
}
