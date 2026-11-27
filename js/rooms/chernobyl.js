import * as THREE from 'three';
import { prop, lectern, roomTitle, figure, figureCase, objectCase, B, RB, M, T, canvasPanel, wallText, plinth } from '../common.js';
import { stanchions } from '../builders.js';
import { mesh } from '../figures.js';

const graphite = () => M.paint(0x2b2b2c, .62, .25);
function sectorShape(r0, r1, a0, a1) {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s;
}
function sectorSolid(r0, r1, h, mat, a0 = 0, a1 = Math.PI * 1.5) {
  const g = new THREE.ExtrudeGeometry(sectorShape(r0, r1, a0, a1), { depth: h, bevelEnabled: false, curveSegments: 48 });
  g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, mat); // extrudes upward from y=0
}

function rbmkModel() {
  const g = new THREE.Group(), R = 1.0, cell = .118, core = .72, y0 = .2;
  // lower plate & upper biological shield ("Elena"), quadrant removed
  g.add(sectorSolid(0, 1.12, .12, M.steel())); g.children.at(-1).position.y = y0 - .12;
  const lid = sectorSolid(0, 1.12, .14, M.paint(0x5d5a52, .5, .6)); lid.position.y = y0 + core; g.add(lid);
  // concrete biological shield & water tank ring
  const ring = sectorSolid(1.16, 1.42, core + .28, M.concreteRaw()); ring.position.y = y0 - .14; g.add(ring);
  const tank = sectorSolid(1.12, 1.16, core, M.paint(0x8d8a80, .5, .4)); tank.position.y = y0; g.add(tank);
  // graphite stack with channel bores
  const blk = new THREE.BoxGeometry(cell - .006, core, cell - .006), gm = graphite();
  const capG = new THREE.BoxGeometry(cell - .012, .024, cell - .012), capGrey = M.paint(0x8e8d86, .45, .7), capRed = M.paint(0x8a4a3a, .5, .3), capPale = M.paint(0xc9c3b0, .5, .3);
  let n = 0;
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
    const x = i * cell, z = j * cell; if (Math.hypot(x, z) > R - .02) continue;
    if (x > cell * .4 && z > cell * .4) continue; // cutaway quadrant facing visitors
    const b = new THREE.Mesh(blk, gm); b.position.set(x, y0 + core / 2, z); g.add(b);
    if (Math.hypot(x, z) < R - .06) { // top cover caps (the reactor hall 'patch' floor)
      const v = ((i * 13 + j * 7) % 11), cm = v === 0 ? capRed : v === 5 ? capPale : capGrey;
      const cp = new THREE.Mesh(capG, cm); cp.position.set(x, y0 + core + .14 + .012, z); g.add(cp);
    }
    n++;
  }
  // exposed fuel channel inside cut face (one highlighted column)
  for (let k = 0; k < 6; k++) { const fx = (k + 1) * cell, z = cell * .4; }
  for (const [fx, fz] of [[.12, .5], [.36, .2], [.6, .12]]) { const fuel = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, core + .02, 16), M.paint(0x9c7a45, .35, .8)); fuel.position.set(fx, y0 + core / 2, fz); g.add(fuel); }
  // labels plate (scale bar)
  return g;
}

function controlRoom(ctx) {
  const g = new THREE.Group(), panelMat = M.paint(0xa6ae9f, .55);
  g.add(B(7.35, .06, 3.7, M.paint(0x8d8778, .7), -5.175, .03, -40.0)); // linoleum platform
  const drawMimic = (seed) => (c, W, H) => {
    const r = T.rng(seed); c.fillStyle = '#9aa294'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < W; x += W / 6) c.fillRect(x, 0, 2, H);
    if (seed === 3) { // core mimic: circular array of rod position lamps
      const cx = W / 2, cy = H * .38, R = H * .3, s = R / 14;
      c.fillStyle = '#2e322d'; c.beginPath(); c.arc(cx, cy, R + s * 2, 0, 6.28); c.fill();
      for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { if (Math.hypot(i, j) > 14) continue; const v = r(); c.fillStyle = v > .93 ? '#e8d9a0' : v > .9 ? '#d0745f' : '#566050'; c.fillRect(cx + i * s - s * .35, cy + j * s - s * .35, s * .7, s * .7); }
    } else {
      for (let k = 0; k < 9; k++) { const gx = W * (.08 + (k % 3) * .3), gy = H * (.08 + Math.floor(k / 3) * .17); c.fillStyle = '#e9e6dc'; c.beginPath(); c.arc(gx + W * .07, gy + H * .06, H * .05, 0, 6.28); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(gx + W * .07, gy + H * .06); c.lineTo(gx + W * .07 + Math.cos(r() * 3) * H * .04, gy + H * .06 - Math.sin(r() * 3) * H * .04); c.stroke(); }
    }
    for (let i = 0; i < 60; i++) { const x = r() * W, y = H * (.62 + r() * .32); c.fillStyle = r() > .85 ? '#e2c67a' : '#3d443b'; c.fillRect(x, y, W * .018, H * .012); }
    c.fillStyle = '#2b2f2a'; for (let i = 0; i < 40; i++) c.fillRect(W * (.04 + (i % 20) * .047), H * (.86 + Math.floor(i / 20) * .05), W * .02, H * .025);
  };
  [-7.62, -5.2, -2.78].forEach((x, i) => {
    g.add(B(2.4, 2.4, .5, panelMat, x, 1.26, -41.55));
    const face = canvasPanel(2.34, 2.3, drawMimic(i + 2), { ppm: 280, frame: false, emissive: .25 }); face.position.set(x, 1.26, -41.29); g.add(face);
    g.add(B(2.4, .08, .62, M.paint(0x7d8577, .5), x, 2.5, -41.5));
  });
  // operator desk (sloped top)
  for (const x of [-7.0, -4.2]) {
    g.add(B(2.6, .72, .7, panelMat, x, .42, -39.7));
    const top = B(2.6, .05, .62, M.paint(0x8f978a, .5), x, .82, -39.62); top.rotation.x = .28; g.add(top);
    const sw = canvasPanel(2.5, .55, (c, W, H) => { const r = T.rng(x * 10 | 0); c.fillStyle = '#8f978a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.fillStyle = r() > .8 ? '#c95a45' : r() > .5 ? '#202320' : '#e3dfcf'; c.beginPath(); c.arc(W * (.03 + (i % 30) * .032), H * (.2 + Math.floor(i / 30) * .3), H * .07, 0, 6.28); c.fill(); } }, { ppm: 300, frame: false });
    sw.position.set(x, .855, -39.6); sw.rotation.x = -Math.PI / 2 + .28; g.add(sw);
    // chair
    const ch = new THREE.Group(); ch.add(B(.46, .06, .46, M.leather(0x3d3a33), 0, .48, 0)); ch.add(B(.46, .5, .05, M.leather(0x3d3a33), 0, .78, -.22)); ch.add(B(.04, .46, .04, M.darkMetal(), 0, .24, 0)); ch.add(B(.5, .03, .06, M.darkMetal(), 0, .02, 0)); ch.add(B(.06, .03, .5, M.darkMetal(), 0, .02, 0));
    ch.position.set(x + .3, .06, -38.75); ch.rotation.y = Math.PI + .2; g.add(ch);
  }
  // dropped fluorescent soffit
  g.add(B(6.8, .1, 2.4, M.paint(0xd8d8d0, .7), -5.2, 3.1, -40.5));
  for (const x of [-7, -5.2, -3.4]) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, .03, .12), M.emissive(0xe9f2ec, 1.4)); t.position.set(x, 3.04, -40.5); g.add(t); }
  g.add(stanchions([[-8.6, -37.85], [-6.3, -37.85], [-4, -37.85], [-1.8, -37.85]]));
  ctx.exhibit('ch_control', g, {
    collide: false,
    lights: [{ pos: [-5.2, 3.0, -38.2], target: [-5.2, 1.2, -41.3], angle: .9, intensity: .7, color: 0xe6f0ea, fixture: false }],
    stop: [-4.6, -35.2, -5.2, 1.4, -41],
  });
  ctx.collider(-8.85, -41.85, -1.5, -37.8);
  lectern(ctx, 'ch_control', -1.2, -37.2, 0);
}

function corium() {
  const geo = new THREE.SphereGeometry(.5, 96, 64), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.z, v.x), yy = v.y / .5;
    let r = 1 + .07 * Math.sin(a * 7 + yy * 5) + .05 * Math.sin(a * 13 - yy * 9) + .035 * Math.sin(yy * 22 + a * 3) + .02 * Math.sin(a * 31 + yy * 17);
    r *= 1 + (yy < 0 ? -yy * .35 : -yy * .12);
    v.x *= r; v.z *= r; v.y = yy > 0 ? v.y * .9 : v.y * .25; v.y += .14 + (yy > .6 ? .05 * Math.sin(a * 5) : 0);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x231b15, roughness: .38, clearcoat: .35, bumpMap: T.tex(T.concrete(120, 13), { srgb: false, repeat: [2, 2] }), bumpScale: 2.5 }));
  return m;
}

function elephantsFoot(ctx) {
  const g = new THREE.Group(), wm = M.wall(0x7d6a52), cr = M.concreteRaw();
  // niche front wall with window (x = 6.6), spanning z -41.85..-36.2
  const fz0 = -41.85, fz1 = -36.2, wz0 = -39.9, wz1 = -38.1, wy0 = .55, wy1 = 1.75, H = 3.6, X = 6.6;
  g.add(B(.3, H, wz0 - fz0, wm, X, H / 2, (fz0 + wz0) / 2)); g.add(B(.3, H, fz1 - wz1, wm, X, H / 2, (wz1 + fz1) / 2));
  g.add(B(.3, wy0, wz1 - wz0, wm, X, wy0 / 2, (wz0 + wz1) / 2)); g.add(B(.3, H - wy1, wz1 - wz0, wm, X, (H + wy1) / 2, (wz0 + wz1) / 2));
  g.add(B(8.85 - X + .15, H, .3, wm, (X + 8.85) / 2, H / 2, fz1)); // side wall
  g.add(B(8.85 - X, .2, fz1 - fz0, wm, (X + 8.85) / 2 + .075, H - .1, (fz0 + fz1) / 2)); // roof
  // window frame and lead glass
  for (const [w, h, y, z] of [[.06, wy1 - wy0 + .12, (wy0 + wy1) / 2, wz0 - .03], [.06, wy1 - wy0 + .12, (wy0 + wy1) / 2, wz1 + .03]]) g.add(B(.36, h, w, M.darkMetal(), X, y, z));
  g.add(B(.36, .06, wz1 - wz0 + .12, M.darkMetal(), X, wy0 - .03, (wz0 + wz1) / 2)); g.add(B(.36, .06, wz1 - wz0 + .12, M.darkMetal(), X, wy1 + .03, (wz0 + wz1) / 2));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(.2, wy1 - wy0, wz1 - wz0), M.leadGlass()); glass.position.set(X, (wy0 + wy1) / 2, (wz0 + wz1) / 2); glass.castShadow = false; g.add(glass);
  // interior: raw concrete corridor
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 5.5), cr); fl.rotation.x = -Math.PI / 2; fl.position.set(7.8, .005, -39); g.add(fl);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.5), cr); bw.rotation.y = -Math.PI / 2; bw.position.set(8.83, 1.75, -39); g.add(bw);
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(.06, .06, 5.4, 14), M.paint(0x5a5a55, .7, .5), 8.6, 3.0 - i * .18, -39, Math.PI / 2));
  const c = corium(); c.position.set(7.75, 0, -39.0); c.scale.set(1.6, 1.05, 1.45); g.add(c);
  ctx.exhibit('ch_foot', g, {
    collide: false,
    lights: [{ pos: [7.6, 3.2, -37.4], target: [7.9, .4, -39], angle: .55, intensity: .55, color: 0xffe2b8, fixture: false }, { pos: [4.2, ctx.room.h - .4, -38.8], target: [6.6, 2.2, -38.8], angle: .45, intensity: .7 }],
    stop: [5.0, -39.0, 7.9, .8, -39],
  });
  ctx.collider(6.45, -41.85, 8.85, -36.05);
  ctx.label('ch_foot', 6.44, 1.45, -37.25, -Math.PI / 2, { w: .62, h: .42, theme: 'dark', ppm: 1000 });
  ctx.marker('ch_foot', 6.44, 1.0, -37.6, -Math.PI / 2);
  const t = wallText([{ text: "The Elephant's Foot", size: .14 }], { width: 2.2, height: .2, color: '#e9e4d9', align: 'center' });
  t.position.set(6.44, 2.25, -39); t.rotation.y = -Math.PI / 2; ctx.add(t);
}

function pripyat(ctx) {
  const g = new THREE.Group(), z0 = -34.6, z1 = -28.6, x1 = -6.6, xb = -8.84, H = 2.8;
  const paper = canvasPanel(6, H, (c, W, Hh) => {
    c.fillStyle = '#c9bfa4'; c.fillRect(0, 0, W, Hh);
    const r = T.rng(9);
    for (let y = 0; y < Hh; y += 70) for (let x = (y / 70 % 2) * 35; x < W; x += 70) { c.strokeStyle = 'rgba(120,98,70,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 12, 20, 0, 0, 6.28); c.stroke(); c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y + 20); c.stroke(); }
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,70,45,${r() * .08})`; c.fillRect(r() * W, r() * Hh, r() * 200, r() * 300); }
    c.fillStyle = 'rgba(70,55,35,.25)'; c.fillRect(0, Hh - 30, W, 30);
  }, { ppm: 160, frame: false });
  paper.position.set(xb + .01, H / 2, (z0 + z1) / 2); paper.rotation.y = Math.PI / 2; g.add(paper);
  for (const z of [z0, z1]) {
    g.add(B(2.4, H, .1, M.wall(0x7d6a52), (xb + x1) / 2 + .05, H / 2, z));
    const sp = canvasPanel(2.24, H, (c, W, Hh) => { c.fillStyle = '#c4b99d'; c.fillRect(0, 0, W, Hh); c.fillStyle = 'rgba(70,55,35,.25)'; c.fillRect(0, Hh - 22, W, 22); }, { ppm: 60, frame: false });
    sp.position.set((xb + x1) / 2 + .03, H / 2, z + (z === z0 ? .051 : -.051)); sp.rotation.y = z === z0 ? 0 : Math.PI; g.add(sp);
  }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6), M.oakFloor()); fl.rotation.x = -Math.PI / 2; fl.position.set((xb + x1) / 2, .02, (z0 + z1) / 2); g.add(fl);
  // window with soft daylight + net curtain
  const wz = -32.6;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), M.emissive(0xdfe6ea, .9)); sky.position.set(xb + .02, 1.65, wz); sky.rotation.y = Math.PI / 2; g.add(sky);
  for (const dz of [-.62, 0, .62]) g.add(B(.06, 1.36, .05, M.paint(0xe9e6dc, .5), xb + .04, 1.65, wz + dz));
  for (const y of [1.0, 1.65, 2.3]) g.add(B(.06, .05, 1.29, M.paint(0xe9e6dc, .5), xb + .04, y, wz));
  g.add(B(.25, .04, 1.4, M.paint(0xe9e6dc, .5), xb + .12, .98, wz));
  const net = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6), new THREE.MeshStandardMaterial({ color: 0xf4f1e8, transparent: true, opacity: .45, roughness: 1, side: THREE.DoubleSide, depthWrite: false })); net.position.set(xb + .14, 1.55, wz); net.rotation.y = Math.PI / 2; net.castShadow = false; g.add(net);
  // table with cloth, two chairs
  const tx = -7.6, tz = -30.6;
  g.add(mesh(new THREE.CylinderGeometry(.48, .5, .05, 40), M.fabric(0xf0ece2), tx, .75, tz));
  g.add(mesh(new THREE.CylinderGeometry(.5, .56, .28, 40, 1, true), M.fabric(0xf0ece2), tx, .6, tz));
  g.add(mesh(new THREE.CylinderGeometry(.05, .07, .5, 12), M.walnut(), tx, .3, tz));
  g.add(mesh(new THREE.CylinderGeometry(.06, .05, .09, 16), M.paint(0xf3f1ea, .3), tx - .12, .82, tz + .1)); // cup
  g.add(mesh(new THREE.CylinderGeometry(.11, .11, .015, 24), M.paint(0xf3f1ea, .3), tx + .15, .785, tz - .05)); // plate
  for (const [dx, dz, ry] of [[0, .72, Math.PI], [0, -.72, 0]]) {
    const ch = new THREE.Group(); ch.add(B(.42, .04, .42, M.walnut(), 0, .45, 0)); ch.add(B(.42, .5, .03, M.walnut(), 0, .72, -.2));
    for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) ch.add(B(.035, .45, .035, M.walnut(), a, .225, b));
    ch.position.set(tx + dx, .02, tz + dz); ch.rotation.y = ry + .15; g.add(ch);
  }
  // sideboard, radio, television
  g.add(B(.5, .85, 1.6, M.walnut(), -8.55, .45, -33.4));
  g.add(prop('television_02', -8.55, .875, -33.0, Math.PI / 2, 1.0));
  g.add(prop('russian_food_cans_01', -8.5, .875, -33.85, Math.PI / 2 + .3));
  g.add(prop('alarm_clock_01', -7.38, .775, -30.48, -1.1));
  g.add(prop('vintage_suitcase', -7.35, .02, -34.25, .04, .85));
  g.add(prop('old_gas_mask', -8.45, 2.02, -31.2, Math.PI / 2 - .25, 1)); // hung on a hook, as in many Soviet homes
  // wall calendar and toy
  const cal = canvasPanel(.32, .45, (c, W, Hh) => { c.fillStyle = '#f2eee3'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#9b3b2a'; c.fillRect(0, 0, W, Hh * .32); c.fillStyle = '#f2eee3'; c.font = `500 ${Hh * .12}px ${T.SANS}`; c.textAlign = 'center'; c.fillText('1986', W / 2, Hh * .2); c.fillStyle = '#333'; c.font = `400 ${Hh * .045}px ${T.SANS}`; for (let d = 0; d < 30; d++) c.fillText(String(d + 1), W * (.12 + (d % 7) * .127), Hh * (.42 + Math.floor(d / 7) * .11)); c.strokeStyle = '#9b3b2a'; c.lineWidth = 3; c.beginPath(); c.arc(W * (.12 + (25 % 7) * .127), Hh * (.42 + 3 * .11) - 6, 13, 0, 6.28); c.stroke(); }, { ppm: 900, frame: false });
  cal.position.set(xb + .02, 1.7, -29.6); cal.rotation.y = Math.PI / 2; g.add(cal);
  g.add(mesh(new THREE.SphereGeometry(.1, 20, 14), M.coated(0x9c4a3a, .5), -7.2, .12, -33.6));
  g.add(stanchions([[-6.3, -28.9], [-6.3, -31.6], [-6.3, -34.3]]));
  ctx.exhibit('ch_pripyat', g, {
    collide: false,
    lights: [{ pos: [-5.2, ctx.room.h - .4, -31.6], target: [-7.8, .9, -31.6], angle: .48, intensity: 1.1, color: 0xffe9cc }],
    stop: [-3.6, -31.6, -8, 1.3, -31.6],
  });
  ctx.collider(-8.85, -34.7, -6.2, -28.5);
  lectern(ctx, 'ch_pripyat', -5.8, -29.0, Math.PI / 2);
}

function nscModel() {
  const items = [], g = new THREE.Group(), S = 1 / 300;
  const shape = new THREE.Shape(); const a = 257 / 2 * S, b = 108 * S, t = 12 * S;
  shape.absellipse(0, 0, a, b, 0, Math.PI, false); shape.lineTo(-a + t, 0); shape.absellipse(0, 0, a - t, b - t, Math.PI, 0, true); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 162 * S, bevelEnabled: false, curveSegments: 48 }); geo.translate(0, 0, -81 * S);
  const arch = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: T.tex(T.lattice(), { repeat: [6, 3] }), color: 0xd7dadc, metalness: .6, roughness: .4 }));
  g.add(arch);
  const ground = B(1.3, .02, .8, M.paint(0x8b8a7e, .9), 0, -.01, 0); g.add(ground);
  for (const x of [-a + t / 2, a - t / 2]) g.add(B(.012, .006, .78, M.steel(), x, .003, 0));
  // Unit 4 + old shelter (stepped walls)
  g.add(B(.24, .2, .24, M.paint(0x9a978d, .8), 0, .1, 0)); g.add(B(.2, .06, .26, M.paint(0x7f7c72, .8), -.02, .23, 0));
  for (let i = 0; i < 4; i++) g.add(B(.04, .19 - i * .04, .26, M.paint(0x8c897f, .8), .14 + i * .04, (.19 - i * .04) / 2, 0));
  g.add(B(.5, .12, .16, M.paint(0xb3afa3, .8), .3, .06, -.25)); g.add(B(.3, .16, .22, M.paint(0xa8a498, .8), -.38, .08, .18));
  g.position.y = .02; items.push(g);
  return items;
}

function zoneMap(g, W, H) {
  g.fillStyle = '#e7e2d6'; g.fillRect(0, 0, W, H);
  const u = W / 100, cx = W * .44, cy = H * .5, km = H / 80; // 80 km tall map
  g.fillStyle = '#dcd5c4'; g.fillRect(0, 0, W, cy - 12 * km); // Belarus (north)
  g.strokeStyle = '#8a8274'; g.setLineDash([u * .8, u * .6]); g.lineWidth = u * .25; g.beginPath(); g.moveTo(0, cy - 12 * km); g.bezierCurveTo(W * .3, cy - 14 * km, W * .5, cy - 10 * km, W, cy - 16 * km); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#8fa2ab'; g.lineWidth = u * .9; g.beginPath(); g.moveTo(cx + 3 * km, 0); g.bezierCurveTo(cx + 6 * km, cy - 25 * km, cx + 2 * km, cy - 4 * km, cx + 4 * km, cy + 6 * km); g.bezierCurveTo(cx + 6 * km, cy + 20 * km, cx + 14 * km, cy + 26 * km, cx + 18 * km, H); g.stroke();
  g.fillStyle = '#a9b8be'; g.beginPath(); g.ellipse(cx + 20 * km, H - 4 * km, 8 * km, 12 * km, .3, 0, 6.28); g.fill();
  for (const [r, lab] of [[30, '30 km'], [10, '10 km']]) { g.strokeStyle = '#9b3b2a'; g.lineWidth = u * .35; g.beginPath(); g.arc(cx, cy, r * km, 0, 6.28); g.stroke(); g.fillStyle = '#9b3b2a'; g.font = `600 ${u * 1.7}px ${T.SANS}`; g.fillText(lab, cx + r * km * .72 + u, cy - r * km * .72); }
  const dot = (x, y, s, label, col = '#25231f') => { g.fillStyle = col; g.beginPath(); g.arc(x, y, s, 0, 6.28); g.fill(); g.font = `500 ${u * 2}px ${T.SANS}`; g.fillText(label, x + s * 2, y + u * .7); };
  dot(cx, cy, u * .9, 'Chernobyl NPP', '#9b3b2a'); dot(cx + 2.5 * km, cy - 3 * km, u * .6, 'Pripyat'); dot(cx + 9 * km, cy + 12 * km, u * .6, 'Chernobyl (town)');
  g.fillStyle = '#6b6459'; g.font = `600 ${u * 1.6}px ${T.SANS}`; T.spaced(g, u * .3); g.fillText('BELARUS', u * 3, u * 4); g.fillText('UKRAINE', u * 3, cy - 12 * km + u * 4); g.fillText('KYIV RESERVOIR ↓', cx + 10 * km, H - u * 2); T.spaced(g, 0);
  g.fillStyle = '#25231f'; g.font = `400 ${u * 4.2}px ${T.SERIF}`; g.fillText('The Exclusion Zone', W * .7, u * 6);
  g.fillStyle = '#6b6459'; g.font = `400 ${u * 1.7}px ${T.SANS}`; g.fillText('Schematic. Distances approximate.', W * .7, u * 9.2);
}

export default function build(ctx) {
  const h = ctx.room.h;
  // Intro partition
  const part = B(5, 3.6, .3, M.wall(0x6e5d48), 4.1, 1.8, -21.2); ctx.add(part); ctx.collider(1.6, -21.35, 6.6, -21.05);
  roomTitle(ctx, 4.1, 2.75, -21.04, 0, 'Chernobyl, 1986', 'Gallery 1', { width: 4.4, size: .44 });
  ctx.label('ch_intro', 3.5, 1.45, -21.04, 0, { w: 1.3, h: .86, theme: 'dark', ppm: 750 });
  ctx.marker('ch_intro', 4.5, 1.15, -21.04, 0);
  ctx.stop('ch_intro', 3.6, -18.9, 4.0, 1.9, -21.2);
  ctx.light({ pos: [4.1, h - .4, -18.9], target: [4.1, 2.0, -21.05], angle: .55, intensity: 1.5 });

  // Night timeline (west wall)
  const night = canvasPanel(5.8, 2.3, (g, W, H) => {
    g.fillStyle = '#1d1e20'; g.fillRect(0, 0, W, H); const u = H / 100;
    g.fillStyle = '#a69f92'; g.font = `600 ${u * 3}px ${T.SANS}`; T.spaced(g, u * .6); g.fillText('25–26 APRIL 1986', u * 6, u * 10); T.spaced(g, 0);
    g.fillStyle = '#efebe3'; g.font = `400 ${u * 9}px ${T.SERIF}`; g.fillText('The Night of the Test', u * 6, u * 22);
    const rows = [['25 April, 01:06', 'Planned reduction of reactor power begins ahead of a turbine run-down test.'], ['25 April, 14:00', 'The grid controller in Kyiv asks the plant to delay; the test is postponed into the night shift.'], ['26 April, 00:28', 'Power falls far below the intended level. Operators withdraw control rods to recover it.'], ['01:23:04', 'The test begins. Steam to the turbine is shut off; coolant flow starts to fall.'], ['01:23:40', 'The AZ-5 emergency shutdown button is pressed.'], ['Seconds later', 'A power surge ruptures fuel channels. Two explosions destroy the reactor.']];
    rows.forEach(([t, d], i) => {
      const y = u * 34 + i * u * 10.5;
      g.fillStyle = i >= 3 ? '#d98b6f' : '#d3cdc2'; g.font = `500 ${u * 3.6}px ${T.SERIF}`; g.fillText(t, u * 6, y);
      g.fillStyle = '#c9c3b7'; g.font = `400 ${u * 3.1}px ${T.SANS}`; g.fillText(d, W * .24, y);
      g.fillStyle = '#4a4740'; g.fillRect(u * 6, y + u * 3.6, W - u * 12, 1.5);
    });
  }, { ppm: 300 });
  night.position.set(-8.83, 1.95, -23.4); night.rotation.y = Math.PI / 2; ctx.add(night);
  ctx.exhibitBox('ch_night', new THREE.Box3(new THREE.Vector3(-8.9, .8, -26.3), new THREE.Vector3(-8.75, 3.1, -20.5)));
  ctx.marker('ch_night', -8.83, .6, -20.8, Math.PI / 2);
  ctx.stop('ch_night', -5.0, -23.4, -8.8, 1.95, -23.4);
  for (const z of [-21.6, -25.2]) ctx.light({ pos: [-6.7, h - .4, z], target: [-8.8, 1.9, z], angle: .5, intensity: 1.0 });

  // RBMK model
  const rb = new THREE.Group(); rb.add(plinth(3.1, 3.1, .55, M.plinthCharcoal()));
  const model = rbmkModel(); model.position.y = .55; rb.add(model); rb.position.set(0, 0, -28.6);
  ctx.exhibit('ch_rbmk', rb, {
    lights: [{ pos: [2.2, h - .4, -25.8], target: [0, 1.2, -28.6], angle: .36, intensity: 2.0 }, { pos: [-2.6, h - .4, -30.8], target: [0, 1.0, -28.6], angle: .4, intensity: .9 }],
    stop: [2.6, -25.0, 0, 1.0, -28.6],
  });
  lectern(ctx, 'ch_rbmk', 1.0, -26.35, 0);
  ctx.shadow(0, -28.6, 2.0);

  controlRoom(ctx);
  elephantsFoot(ctx);

  // Liquidators
  const liq = figure({ suit: M.fabric(0xe8e5da, .95), boots: M.rubber(0x262624, .6), tallBoots: true, gloves: M.fabric(0xdcd8cc), head: ['cap', 'lepestok'], dosimeter: true });
  figureCase(ctx, 'ch_liquidators', 8.2, -22.9, -Math.PI / 2, [liq], { w: 1.6 });
  const bio = figure({ suit: M.fabric(0x5d6450, .9), boots: M.rubber(0x1d1d1d, .6), tallBoots: true, gloves: M.rubber(0x2a2a2a, .55), gauntlet: true, lead: true, head: ['gasmask', 'goggles'], gearOpts: { canister: 'front' } });
  figureCase(ctx, 'ch_biorobot', 8.2, -25.4, -Math.PI / 2, [bio], { w: 1.6 });

  pripyat(ctx);

  // NSC model
  objectCase(ctx, 'ch_nsc', 1.9, -34.9, 0, nscModel(), { w: 1.7, d: 1.2, base: .9, glassH: .75 });
  // Exclusion zone map (north wall)
  const zm = canvasPanel(3.6, 2.4, zoneMap, { ppm: 330 }); zm.position.set(3.4, 2.05, -41.83); ctx.add(zm);
  ctx.exhibitBox('ch_zone', new THREE.Box3(new THREE.Vector3(1.6, .85, -41.9), new THREE.Vector3(5.2, 3.25, -41.75)));
  ctx.marker('ch_zone', 1.35, 1.0, -41.83, 0);
  ctx.stop('ch_zone', 3.4, -37.6, 3.4, 2.0, -41.8);
  ctx.light({ pos: [3.4, h - .4, -39.6], target: [3.4, 2.0, -41.8], angle: .55, intensity: 1.2 });

  // Next gallery sign above east door
  const ns = wallText([{ text: '2   Hall of Accidents  →', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3, height: .16, color: '#bdb6a8', align: 'center' });
  ns.position.set(8.84, 3.68, -30); ns.rotation.y = -Math.PI / 2; ctx.add(ns);
}
