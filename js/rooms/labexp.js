// Chemistry Class (v5): reagent shelf with readable labels, chemical-store hatch, hot plate + stir rod, and the
// "My Suit Collection" case of historic suits that are won by finishing experiments.
import * as THREE from 'three';
import * as BGU from 'three/addons/BufferGeometryUtils.js';
import { B, RB, M, T, figure, wallText } from '../common.js';
import { world } from '../world.js';
import { ITEMS, drawLabel } from '../picto.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---- labelled reagent bottle: ONE lathe mesh, everything painted on its own canvas ----
const PROFILE = [[.001, 0], [.078, 0], [.08, .01], [.08, .05], [.08, .09], [.08, .13], [.08, .17], [.08, .19], [.06, .215], [.032, .235], [.032, .25], [.037, .252], [.037, .29], [.001, .292]].map(([x, y]) => new THREE.Vector2(x, y));
const BOTTLE_GEO = new THREE.LatheGeometry(PROFILE, 28);
const tmp = T.makeCanvas(220, 260);
export function paintBottle(b, id, mode) {
  const c = b.c, g = c.getContext('2d'), W = c.width, H = c.height; b.item = id; b.mode = mode;
  if (!id) { b.mesh.visible = false; return; }
  b.mesh.visible = true; const it = ITEMS[id];
  const vy = (v) => (1 - v) * H; // canvas row of lathe v
  g.fillStyle = it.glass; g.fillRect(0, 0, W, H);
  const lvl = it.kind === 'powder' ? .36 : .43; g.fillStyle = it.c; g.fillRect(0, vy(lvl), W, vy(.08) - vy(lvl));
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(W * .62, vy(.6), W * .03, vy(.1) - vy(.6));
  g.fillStyle = it.cap; g.fillRect(0, 0, W, vy(.77)); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < W; x += 10) g.fillRect(x, 0, 3, vy(.77));
  const k = tmp.getContext('2d'); k.clearRect(0, 0, tmp.width, tmp.height); drawLabel(k, id, 0, 0, tmp.width, tmp.height, mode);
  g.drawImage(tmp, W * .11, vy(.465), W * .28, vy(.16) - vy(.465));
  b.tex.needsUpdate = true;
}
export function makeBottle() {
  const c = T.makeCanvas(512, 512), t = tex(c);
  const mesh = new THREE.Mesh(BOTTLE_GEO, new THREE.MeshStandardMaterial({ map: t, roughness: .18, metalness: 0, envMapIntensity: .8 }));
  mesh.scale.setScalar(1.5); return { mesh, c, tex: t, item: null, s: 1.5 };
}

// merge a figure group into one mesh per material (a handful of draw calls per suit)
function mergeFigure(f) {
  f.updateMatrixWorld(true); const groups = new Map(), out = new THREE.Group();
  f.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const key = o.material.uuid + '|' + Object.keys(g.attributes).sort().join(',') + '|' + (g.index ? 'i' : 'n');
    if (!groups.has(key)) groups.set(key, { mat: o.material, list: [] }); groups.get(key).list.push(g); });
  for (const { mat, list } of groups.values()) { let geo = null; try { geo = BGU.mergeGeometries(list, false); } catch (e) { } if (geo) { const m = new THREE.Mesh(geo, mat); m.castShadow = false; out.add(m); } else for (const g of list) out.add(new THREE.Mesh(g, mat)); }
  return out;
}

export const SUITS = [
  { id: 'smoke', name: 'Smoke Helmet', era: 'About 1910s', glove: '#4a3524', frame: '#b08d57', fig: () => figure({ suit: M.coated(0x3e3a30, .62), inflate: 1.1, gloves: M.leather(0x3a2a1c), gauntlet: true, boots: M.leather(0x2a2018), tallBoots: true, head: ['smokeHelmet'], gearOpts: { hoodMat: M.leather(0x4a3524) }, belt: M.leather(0x3a2a1c) }) },
  { id: 'ph', name: 'WWI Gas Hood', era: '1915', glove: '#6b5f45', frame: '#8f8160', fig: () => figure({ suit: M.fabric(0x6b5f45, .95), boots: M.leather(0x2a2018), head: ['phHood'], gearOpts: { mica: true, hoodColor: 0x8f8160 } }) },
  { id: 'cape', name: 'WWII Gas Cape', era: '1940s', glove: '#2a2a26', frame: '#6b6748', fig: () => figure({ suit: M.fabric(0x6a6448, .95), boots: M.leather(0x231c16), head: ['gasmask', 'brodie'], gearOpts: { hose: true, maskMat: M.rubber(0x2a2a26) }, cape: M.coated(0x6b6748, .55), bag: 0x6f6548 }) },
  { id: 'atomic', name: 'Atomic Age Suit', era: '1950s', glove: '#e2ddd0', frame: '#eeece4', fig: () => figure({ suit: M.cotton(0xeeece4), inflate: 1.1, gloves: M.fabric(0xe2ddd0), boots: M.rubber(0xd9d3c2, .55), tallBoots: true, head: ['hood', 'fullface'], gearOpts: { hoodMat: M.cotton(0xeeece4) }, dosimeter: true }) },
  { id: 'alu', name: 'Silver Proximity Suit', era: '1960s', glove: '#c9ccd0', frame: '#d8dde2', fig: () => figure({ suit: M.aluminized(), inflate: 1.14, gloves: M.aluminized(), gauntlet: true, boots: M.aluminized(), tallBoots: true, head: ['aluHood'] }) },
  { id: 'airfed', name: 'Air-Fed Plastic Suit', era: '1970s', glove: '#7a6a32', frame: '#d8c868', fig: () => figure({ suit: M.coated(0xd8c868, .32), inflate: 1.16, gloves: M.rubber(0x7a6a32, .45), gauntlet: true, boots: M.coated(0xd8c868, .32), tallBoots: true, head: ['visorHood'], gearOpts: { hoodMat: M.coated(0xd8c868, .32) }, tape: M.paint(0xb8a24e, .6) }) },
  { id: 'encap', name: 'Encapsulating Suit', era: '1980s', glove: '#1d1f1b', frame: '#46503a', fig: () => figure({ suit: M.coated(0x46503a, .5), encap: true, gloves: M.rubber(0x1d1f1b, .5), gauntlet: true, boots: M.rubber(0x1b1b19, .6), scba: true }) },
  { id: 'levela', name: 'Modern Level A', era: 'Today', glove: '#2b2f27', frame: '#9fae3a', fig: () => figure({ encap: true, suit: M.coated(0x9fae3a, .4), gloves: M.rubber(0x2b2f27, .5), boots: M.rubber(0x1a1a1a, .55), tallBoots: true }) },
];

export function buildExp(ctx, L) {
  L.paintBottle = paintBottle;
  const h = ctx.room.h, steel = M.steel ? M.steel() : M.darkMetal(), white = M.paint(0xf2f1ec, .5);
  // ---------------- reagent shelf (west wall, z -15.1 .. -18.9) ----------------
  const SZ0 = -15.15, SZ1 = -18.85, SX = 47.36;
  for (const z of [SZ0, (SZ0 + SZ1) / 2, SZ1]) ctx.add(B(.42, 2.25, .04, steel, SX, 1.125, z));
  for (const y of [.42, .92, 1.42, 1.92]) ctx.add(B(.42, .035, SZ0 - SZ1 + .04, white, SX, y, (SZ0 + SZ1) / 2));
  ctx.add(B(.02, 2.2, SZ0 - SZ1, M.paint(0xdedad2, .7), 47.16, 1.1, (SZ0 + SZ1) / 2));
  const sg = wallText([{ text: 'REAGENTS', size: .13, font: 'sans', weight: 700, spacing: .2 }], { width: 1.6, height: .18, color: '#2c2a26', align: 'center' });
  sg.position.set(47.2, 2.4, (SZ0 + SZ1) / 2); sg.rotation.y = Math.PI / 2; ctx.add(sg);
  ctx.collider(47, SZ1 - .05, 47.6, SZ0 + .05);
  L.shelf = [];
  const rowsY = [.437, .937, 1.437], cols = 6;
  for (let r = 0; r < 3; r++) for (let i = 0; i < cols; i++) {
    const b = makeBottle(), z = SZ0 - .32 - i * ((SZ0 - SZ1 - .64) / (cols - 1));
    b.mesh.position.set(SX + .02, rowsY[2 - r], z); b.home = b.mesh.position.clone(); ctx.root.add(b.mesh); paintBottle(b, null);
    const idx = L.shelf.length; L.shelf.push(b);
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(SX - .2, rowsY[2 - r] - .02, z - .24), V(SX + .26, rowsY[2 - r] + .48, z + .24)), kind: 'bottle', id: String(idx), action: () => L.exp && L.exp.bottle(idx) });
  }
  ctx.light({ pos: [49.4, h - .3, -17], target: [47.3, 1.0, -17], angle: .55, intensity: 1.2 });
  ctx.stop('lab_shelf', 49.8, -17.55, 47.3, 1.1, -17.55);
  // highlight ring (hint)
  L.hl = new THREE.Mesh(new THREE.TorusGeometry(.18, .016, 8, 40), new THREE.MeshBasicMaterial({ color: 0x46ff7a, toneMapped: false })); L.hl.rotation.x = Math.PI / 2; L.hl.visible = false; ctx.root.add(L.hl);

  // ---------------- bench additions: hot plate, stir rod, foam / lava / crystals ----------------
  const bk = L.beaker.g; bk.position.y = .985;
  ctx.add(RB(.36, .06, .36, .015, M.paint(0xe9e7e0, .5), bk.position.x, .95, bk.position.z));
  L.hotM = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: .4, metalness: .3, emissive: 0x000000 });
  const hp = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .008, 32), L.hotM); hp.position.set(bk.position.x, .982, bk.position.z); ctx.root.add(hp);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .02, 16), M.blackSatin()); knob.rotation.x = Math.PI / 2; knob.position.set(bk.position.x + .18, .95, bk.position.z); ctx.root.add(knob);
  L.rod = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .42, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transparent: true, opacity: .6 })); L.rod.visible = false; ctx.root.add(L.rod);
  L.foam = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 12), new THREE.MeshStandardMaterial({ color: 0xfdfbf2, roughness: .85 })); L.foam.visible = false; bk.add(L.foam);
  L.blobs = []; for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.025 + i * .005, 12, 8), new THREE.MeshStandardMaterial({ color: 0xd8352a, roughness: .2, emissive: 0x3a0505 })); s.visible = false; bk.add(s); L.blobs.push(s); }
  L.crys = new THREE.Group(); { const cm = new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, roughness: .1, transparent: true, opacity: .85, clearcoat: 1 });
    for (let i = 0; i < 14; i++) { const o = new THREE.Mesh(new THREE.OctahedronGeometry(.018 + (i % 3) * .008), cm); o.position.set(Math.sin(i * 2.4) * .025, .06 + i * .012, Math.cos(i * 2.4) * .025); o.rotation.set(i, i * 2, 0); L.crys.add(o); }
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .34, 6), M.paint(0xa7843e, .8)); st.position.y = .17; L.crys.add(st); }
  L.crys.visible = false; bk.add(L.crys);

  // ---------------- chemical store hatch (partition north face, east part) ----------------
  const HX = 60.3, HZ = -7.5;
  ctx.add(B(1.9, 1.2, .06, M.paint(0x3a3d40, .5, .3), HX, 1.5, HZ - .03));
  ctx.add(B(1.7, 1.0, .02, M.paint(0x15171a, .6), HX, 1.5, HZ - .065));
  ctx.add(B(2.0, .05, .5, steel, HX, .93, HZ - .25)); ctx.add(B(2.0, .9, .04, white, HX, .45, HZ - .48));
  ctx.collider(HX - 1.0, HZ - .52, HX + 1.0, HZ);
  const stt = wallText([{ text: 'CHEMICAL STORE', size: .14, font: 'sans', weight: 700, spacing: .2 }, { text: 'Orders · Label maker', size: .07, font: 'sans', weight: 400, gap: .05 }], { width: 2.0, height: .3, color: '#2c2a26', align: 'center' });
  stt.position.set(HX, 2.35, HZ - .01); stt.rotation.y = Math.PI; ctx.add(stt);
  L.shutter = new THREE.Group(); for (let i = 0; i < 9; i++) L.shutter.add(B(1.7, .1, .03, M.paint(0xb9bec4, .45, .6), 0, -.45 + i * .112, 0));
  L.shutter.position.set(HX, 2.6, HZ - .1); L.shutter.traverse(o => { if (o.isMesh) o.userData.noBatch = true; }); L.shutter.visible = false; ctx.root.add(L.shutter); L.shutterY = 2.6;
  // v6: the store is ALWAYS open — no shutter, a glowing green OPEN sign, and the whole hatch is tappable
  { const c = T.makeCanvas(512, 200), g = c.getContext('2d');
    g.fillStyle = '#1f9a4a'; g.beginPath(); g.roundRect ? g.roundRect(6, 6, 500, 188, 36) : g.rect(6, 6, 500, 188); g.fill();
    g.strokeStyle = '#d6ffe2'; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '800 104px Inter, Arial, sans-serif'; g.fillText('OPEN', 256, 118);
    g.font = '700 40px Inter, Arial, sans-serif'; g.fillStyle = '#eaffef'; g.fillText('TAP TO ORDER', 256, 172);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(.8, .31), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, toneMapped: false }));
    sg.position.set(HX + .35, 1.82, HZ - .12); sg.rotation.y = Math.PI; sg.userData.noBatch = true; ctx.root.add(sg); L.openSign = sg; }
  world.buttons.push({ room: 'lab', box: new THREE.Box3(V(HX - 1.0, .85, HZ - .6), V(HX + 1.0, 2.5, HZ + .02)), kind: 'store', id: 'store', action: () => L.exp && L.exp.openStore(false) });
  // label maker
  ctx.add(RB(.32, .08, .2, .02, M.paint(0xf2c21b, .45), HX - .65, .995, HZ - .3)); ctx.add(B(.18, .01, .06, M.emissive(0x9fe0ff, .8), HX - .65, 1.04, HZ - .34));
  L.delivery = makeBottle(); L.delivery.mesh.position.set(HX + .2, .955, HZ - .3); L.delivery.mesh.rotation.y = Math.PI / 2; ctx.root.add(L.delivery.mesh); paintBottle(L.delivery, null);
  ctx.light({ pos: [HX, h - .3, -9.2], target: [HX, 1.1, HZ], angle: .5, intensity: 1.0 });
  ctx.stop('lab_store', HX, -9.75, HX, 1.25, HZ);

  // ---------------- My Suit Collection (changing zone, south wall, x 52 .. 62) ----------------
  const CX0 = 52.0, CX1 = 62.1, CZ = -.55;
  ctx.add(B(CX1 - CX0, .22, .9, M.plinthCharcoal ? M.plinthCharcoal() : M.blackSatin(), (CX0 + CX1) / 2, .11, CZ));
  ctx.add(B(CX1 - CX0, 2.6, .04, M.paint(0x2e3236, .6), (CX0 + CX1) / 2, 1.3, -.05));
  ctx.add(B(CX1 - CX0, .06, .9, M.paint(0x2e3236, .6), (CX0 + CX1) / 2, 2.6, CZ));
  ctx.add(B(CX1 - CX0, .03, .3, M.emissive(0xfff3dc, 1.2), (CX0 + CX1) / 2, 2.56, CZ));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(CX1 - CX0, 2.35), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transparent: true, opacity: .12, depthWrite: false }));
  glass.position.set((CX0 + CX1) / 2, 1.4, -1.0); glass.rotation.y = Math.PI; glass.userData.noBatch = true; ctx.add(glass);
  ctx.collider(CX0, -1.02, CX1, 0);
  const ct = wallText([{ text: 'MY SUIT COLLECTION', size: .2, font: 'sans', weight: 700, spacing: .22 }, { text: 'Win a suit for every experiment you finish', size: .085, font: 'sans', weight: 400, gap: .05 }], { width: 6, height: .4, color: '#2c2a26', align: 'center' });
  ct.position.set((CX0 + CX1) / 2, 3.05, -.02); ct.rotation.y = Math.PI; ctx.add(ct);
  // name strip (one canvas)
  const nc = T.makeCanvas(2048, 64), nt = tex(nc); L.caseStrip = { c: nc, t: nt };
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(CX1 - CX0 - .1, .16), new THREE.MeshBasicMaterial({ map: nt, toneMapped: false })); strip.position.set((CX0 + CX1) / 2, .12, CZ - .452); strip.rotation.y = Math.PI; strip.userData.noBatch = true; ctx.add(strip);
  // locked placeholder texture
  const qc = T.makeCanvas(128, 256), qg = qc.getContext('2d'); qg.fillStyle = 'rgba(255,255,255,0)'; qg.clearRect(0, 0, 128, 256); qg.strokeStyle = 'rgba(255,255,255,.35)'; qg.lineWidth = 4; qg.setLineDash([10, 8]);
  qg.beginPath(); qg.arc(64, 44, 26, 0, Math.PI * 2); qg.stroke(); qg.beginPath(); qg.moveTo(24, 250); qg.lineTo(24, 110); qg.quadraticCurveTo(64, 70, 104, 110); qg.lineTo(104, 250); qg.stroke();
  qg.setLineDash([]); qg.fillStyle = 'rgba(255,255,255,.55)'; qg.font = '700 64px Inter, sans-serif'; qg.textAlign = 'center'; qg.fillText('?', 64, 176);
  const qm = new THREE.MeshBasicMaterial({ map: tex(qc), transparent: true, depthWrite: false });
  L.case = SUITS.map((s, i) => {
    const xx = CX1 - .62 - i * ((CX1 - CX0 - 1.24) / 7); // viewer looks south, so suit 1 is on their left
    const f = mergeFigure(s.fig()); f.position.set(xx, .22, CZ); f.rotation.y = Math.PI; f.scale.setScalar(.92); f.visible = false; ctx.root.add(f);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.7), qm); q.position.set(xx, 1.1, CZ); q.rotation.y = Math.PI; ctx.root.add(q);
    world.buttons.push({ room: 'lab', box: new THREE.Box3(V(xx - .5, 0, -1.05), V(xx + .5, 2.2, 0)), kind: 'suitcase', id: s.id, action: () => L.exp && L.exp.caseTap(i) });
    return { ...s, f, q, x: xx };
  });
  for (const x of [53.6, 57.05, 60.5]) ctx.light({ pos: [x, h - .25, -2.4], target: [x, 1.0, CZ], angle: .6, intensity: 1.15 });
  ctx.stop('lab_case', 57.05, -3.7, 57.05, 1.15, -.5);
}
export function drawCaseStrip(L, won) {
  const { c, t } = L.caseStrip, g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#16181b'; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle'; const n = L.case.length;
  L.case.forEach((s, i) => { const x = (s.x - 52.05) / (62.05 - 52.05) * W; const u = W - x; const on = won.has(s.id);
    g.fillStyle = on ? '#f4e7c8' : '#6d7177'; g.font = `700 ${on ? 22 : 20}px Inter, sans-serif`; g.fillText(on ? s.name.toUpperCase() : 'LOCKED', u, 24); g.font = '500 17px Inter, sans-serif'; g.fillStyle = on ? '#c9b98f' : '#55595e'; g.fillText(`${i + 1} · ${s.era}`, u, 48); });
  t.needsUpdate = true;
}
