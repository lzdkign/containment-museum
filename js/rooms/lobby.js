import * as THREE from 'three';
import { prop, lectern, roomTitle, figure, B, RB, M, T, canvasPanel, wallText, plinth } from '../common.js';
import { bench } from '../builders.js';
import { LAYOUT } from '../layout.js';
import { ROOMS, EX } from '../data.js';

export function drawPlan(g, W, H, { bg = '#f2efe8', ink = '#24221e', sub = '#7a7367', here } = {}) {
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const xs = LAYOUT.flatMap(r => [r.x0, r.x1]), zs = LAYOUT.flatMap(r => [r.z0, r.z1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const pad = W * .07, s = Math.min((W - pad * 2) / (maxX - minX), (H - pad * 2.2) / (maxZ - minZ));
  const ox = (W - (maxX - minX) * s) / 2, oz = pad * 1.2;
  const X = x => ox + (x - minX) * s, Z = z => oz + (z - minZ) * s;
  const nums = { chernobyl: '1', meltdowns: '2', situations: '3', levels: '4', suits: '5', lobby: '', shop: '' };
  for (const r of LAYOUT) {
    g.fillStyle = r.id === 'lobby' ? '#d9d2c4' : r.id === 'shop' ? '#e6dfd2' : '#ffffff';
    g.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * s, (r.z1 - r.z0) * s);
    g.strokeStyle = ink; g.lineWidth = Math.max(2, W * .004); g.strokeRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * s, (r.z1 - r.z0) * s);
    const cx = X((r.x0 + r.x1) / 2), cy = Z((r.z0 + r.z1) / 2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (nums[r.id]) { g.fillStyle = ink; g.font = `400 ${Math.round(W * .05)}px ${T.SERIF}`; g.fillText(nums[r.id], cx, cy - W * .025); }
    g.fillStyle = sub; g.font = `600 ${Math.round(W * .0165)}px ${T.SANS}`; T.spaced(g, W * .002);
    const nm = ROOMS[r.id].name.toUpperCase(); const words = nm.split(' ');
    const mid = Math.ceil(words.length / 2), l1 = words.length > 2 ? words.slice(0, mid).join(' ') : nm, l2 = words.length > 2 ? words.slice(mid).join(' ') : '';
    g.fillText(l1, cx, cy + W * .03); if (l2) g.fillText(l2, cx, cy + W * .052); T.spaced(g, 0);
  }
  if (here) { g.fillStyle = '#9b3b2a'; g.beginPath(); g.arc(X(here[0]), Z(here[1]), W * .012, 0, 6.28); g.fill(); g.fillStyle = ink; g.font = `500 ${Math.round(W * .017)}px ${T.SANS}`; g.fillText('You are here', X(here[0]), Z(here[1]) + W * .03); }
  g.fillStyle = sub; g.font = `600 ${Math.round(W * .018)}px ${T.SANS}`; g.textAlign = 'center'; T.spaced(g, W * .003);
  g.fillText('ENTRANCE', X(0), Z(maxZ) + W * .035); T.spaced(g, 0);
}

export default function build(ctx) {
  const { room } = ctx, h = room.h;
  // --- Museum name above the gallery entrance (north wall) ---
  const name = wallText([
    { text: 'Containment', size: .78, gap: 1.05 },
    { text: 'A Museum of Nuclear Disaster & Protective Equipment', size: .19, font: 'sans', weight: 400, spacing: .22, upper: true, color: '#5f594f' },
  ], { width: 9, height: 1.15, color: '#26241f', align: 'center', ppm: 240 });
  name.position.set(0, 4.95, -17.84); ctx.add(name);
  ctx.light({ pos: [0, h - .3, -14.5], target: [0, 4.9, -17.8], angle: .5, intensity: 2.2 });

  // --- Entrance glazing (south wall) with daylight beyond ---
  const day = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.6), new THREE.MeshBasicMaterial({ color: 0xf4f1ea, toneMapped: true }));
  day.position.set(0, 1.8, -.06); day.rotation.y = Math.PI; day.userData.noBatch = true; day.rotation.y = 0; day.position.z = -.02;
  const ent = new THREE.Group();
  for (let i = 0; i <= 4; i++) ent.add(B(.07, 3.6, .1, M.bronze(), -3.5 + i * 1.75, 1.8, -.2));
  ent.add(B(7.07, .08, .1, M.bronze(), 0, 3.6, -.2)); ent.add(B(7.07, .08, .1, M.bronze(), 0, .04, -.2));
  for (let i = 0; i < 4; i++) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 3.5), M.glass()); gl.position.set(-2.625 + i * 1.75, 1.8, -.2); gl.rotation.y = Math.PI; ent.add(gl); }
  for (const x of [-.12, .12]) ent.add(B(.03, .7, .03, M.steel(), x, 1.1, -.27));
  // cut opening: draw opening as bright "outdoors" just in front of the wall
  day.position.set(0, 1.8, -.16); day.rotation.y = Math.PI; ent.add(day);
  ctx.add(ent);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), M.rubber(0x2d2b29, .95)); mat.rotation.x = -Math.PI / 2; mat.position.set(0, .004, -1.4); ctx.add(mat);

  // --- Signature object: Level A suit on drum plinth ---
  const sig = new THREE.Group();
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .42, 64), M.plinthWhite()); drum.position.y = .21; sig.add(drum);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .02, 64), M.blackSatin()); base.position.y = .01; sig.add(base);
  const f = figure({ encap: true, suit: M.coated(0x9fae3a, .4), gloves: M.rubber(0x2a2a28, .5), boots: M.rubber(0x1a1a1a, .55), tallBoots: true });
  f.position.y = .42; sig.add(f); sig.position.set(0, 0, -9);
  ctx.exhibit('signature', sig, {
    lights: [{ pos: [-2.4, h - .4, -11.8], target: [0, 1.4, -9], angle: .3, intensity: 2.4 }, { pos: [2.6, h - .4, -6.8], target: [0, 1.2, -9], angle: .32, intensity: 1.3 }],
    stop: [0, -5.4, 0, 1.25, -9],
  });
  lectern(ctx, 'signature', 1.05, -7.85, 0, { number: 1 });
  ctx.shadow(0, -9, 1.1);

  // --- Benches ---
  for (const [x, z] of [[-8.25, -.9], [8.25, -.9], [-8.3, -17.2], [8.3, -17.2]]) { ctx.add(prop('potted_plant_02', x, 0, z, x * .3 + z, 2.1)); ctx.collider(x - .55, z - .55, x + .55, z + .55); }
  for (const x of [-4.6, 4.6]) { const b = bench(2.4); b.position.set(x, 0, -9); b.rotation.y = Math.PI / 2; ctx.add(b); ctx.collider(x - .3, -10.25, x + .3, -7.75); ctx.shadow(x, -9, .7, .003, .3); }

  // --- Reception desk ---
  const desk = new THREE.Group();
  desk.add(B(.7, 1.02, 3.6, M.walnut(), 0, .51, 0)); desk.add(B(.86, .04, 3.76, M.paint(0xe9e5dc, .3), 0, 1.04, 0));
  desk.add(B(.02, .06, 3.6, M.brass(), .36, .9, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.36, .23), M.emissive(0x9fb4c2, .55)); scr.position.set(-.1, 1.22, .6); scr.rotation.y = -Math.PI / 2 - .3; desk.add(scr);
  desk.add(B(.04, .26, .4, M.blackSatin(), -.12, 1.2, .6)); desk.children.at(-1).rotation.y = -.3;
  for (let i = 0; i < 6; i++) desk.add(B(.21, .006, .15, M.paint([0xeae6dc, 0xd6d0c2, 0x2f2d2a][i % 3], .6), .12, 1.065 + i * .006, -1.2 + (i % 3) * .02));
  desk.position.set(-6.2, 0, -12.5); ctx.add(desk); ctx.collider(-6.65, -14.4, -5.75, -10.6);
  const ds = wallText([{ text: 'Information', size: .11, font: 'sans', weight: 500, spacing: .2, upper: true }], { width: 1.6, height: .16, color: '#6f675a', align: 'center' });
  ds.position.set(-5.84, .75, -12.5); ds.rotation.y = Math.PI / 2; ctx.add(ds);
  ctx.light({ pos: [-4.2, h - .4, -12.5], target: [-6.2, 1.0, -12.5], angle: .5, intensity: 1.1 });

  // --- Welcome panel (east wall) ---
  ctx.label('welcome', 8.84, 1.6, -11.6, -Math.PI / 2, { w: 1.5, h: 1.05, theme: 'light', ppm: 700 });
  ctx.marker('welcome', 8.84, 1.0, -10.75, -Math.PI / 2);
  ctx.stop('welcome', 5.6, -11.6, 8.8, 1.6, -11.6);
  roomTitle(ctx, 8.84, 3.1, -11.6, -Math.PI / 2, 'Welcome', 'Containment', { dark: false, width: 3, size: .36 });
  ctx.light({ pos: [6.4, h - .4, -11.6], target: [8.8, 1.8, -11.6], angle: .42, intensity: 1.4 });

  // --- Floor plan totem ---
  const tot = new THREE.Group();
  tot.add(B(1.0, 1.8, .12, M.plinthCharcoal(), 0, .9, 0));
  const plan = canvasPanel(.84, 1.2, (g, W, H) => { drawPlan(g, W, H, { here: [2.8, -3.6] }); }, { ppm: 900, frame: false });
  plan.position.set(0, 1.05, .061); tot.add(plan);
  const pt = wallText([{ text: 'Museum Plan', size: .07, font: 'sans', weight: 600, spacing: .25, upper: true }], { width: .84, height: .1, color: '#ddd6c9', align: 'center', ppm: 600 });
  pt.position.set(0, 1.71, .062); tot.add(pt);
  tot.position.set(3.4, 0, -3.8); tot.rotation.y = -.35;
  ctx.exhibit('map', tot, { light: { pos: [3.2, h - .5, -1.5], target: [3.4, 1.2, -3.8], angle: .35, intensity: 1.2 }, stop: [2.6, -1.8, 3.4, 1.2, -3.8] });
  { const p = new THREE.Vector3(.36, .32, .062).applyAxisAngle(new THREE.Vector3(0, 1, 0), -.35); ctx.marker('map', 3.4 + p.x, p.y, -3.8 + p.z, -.35); }

  // --- Timeline wall (west) ---
  const events = EX.timeline.body.split('\n').map(l => l.split(' — '));
  const tl = canvasPanel(10.4, 1.9, (g, W, H) => {
    g.fillStyle = '#e4dfd4'; g.fillRect(0, 0, W, H);
    const u = H / 100; g.fillStyle = '#25231f'; g.font = `400 ${u * 10}px ${T.SERIF}`; g.textBaseline = 'top'; g.fillText('A Century of Protection', u * 6, u * 6);
    g.fillStyle = '#6b6459'; g.font = `600 ${u * 3.1}px ${T.SANS}`; T.spaced(g, u * .6); g.fillText('TIMELINE, 1915 TO TODAY', u * 6, u * 19); T.spaced(g, 0);
    const y0 = H * .44, x0 = W * .03, x1 = W * .97; g.fillStyle = '#25231f'; g.fillRect(x0, y0, x1 - x0, u * .5);
    const year = s => parseInt(s, 10), Y0 = 1910, Y1 = 2025, X = yr => x0 + (yr - Y0) / (Y1 - Y0) * (x1 - x0);
    for (let yr = 1910; yr <= 2020; yr += 10) { g.fillRect(X(yr), y0 - u * 1.5, u * .3, u * 3.5); g.font = `500 ${u * 2.8}px ${T.SANS}`; g.fillStyle = '#6b6459'; g.fillText(String(yr), X(yr) - u * 3.2, y0 - u * 6.2); g.fillStyle = '#25231f'; }
    let last = -1e9, row = 0;
    events.forEach(([yrs, txt]) => {
      const x = X(year(yrs)); row = (x - last < W * .11) ? (row + 1) % 3 : 0; last = x;
      const ty = y0 + u * 6 + row * u * 17;
      g.fillStyle = '#9b3b2a'; g.beginPath(); g.arc(x, y0 + u * .25, u * 1.2, 0, 6.28); g.fill();
      g.fillStyle = '#b4ab99'; g.fillRect(x, y0 + u, u * .2, ty - y0 - u);
      g.fillStyle = '#25231f'; g.font = `500 ${u * 3.6}px ${T.SERIF}`; g.fillText(yrs, x + u, ty);
      g.fillStyle = '#3c3933'; g.font = `400 ${u * 2.7}px ${T.SANS}`;
      T.wrapText(g, txt, W * .1).slice(0, 3).forEach((l, i) => g.fillText(l, x + u, ty + u * 4.6 + i * u * 3.4));
    });
  }, { ppm: 360, frame: false });
  tl.position.set(-8.84, 2.0, -11.7); tl.rotation.y = Math.PI / 2;
  ctx.add(tl);
  const tlBox = new THREE.Box3(new THREE.Vector3(-8.9, 1.05, -16.9), new THREE.Vector3(-8.75, 2.95, -6.5));
  ctx.exhibitBox('timeline', tlBox);
  ctx.marker('timeline', -8.84, 1.0, -6.9, Math.PI / 2);
  ctx.stop('timeline', -5.2, -11.7, -8.8, 1.9, -11.7);
  for (const z of [-8.2, -11.7, -15.2]) ctx.light({ pos: [-6.6, h - .4, z], target: [-8.8, 1.9, z], angle: .5, intensity: 1.1 });

  // --- Ceiling: linear light slots ---
  for (const x of [-4.5, 0, 4.5]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(.12, 15), M.emissive(0xfff4e6, 1.6)); s.rotation.x = Math.PI / 2; s.position.set(x, h - .01, -9); ctx.add(s); }
  // door headers signage
  const g1 = wallText([{ text: '1   Chernobyl, 1986', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3, height: .16, color: '#4a463f', align: 'center' });
  g1.position.set(0, 3.68, -17.84); ctx.add(g1);
  const g2 = wallText([{ text: 'Museum Store', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 2.4, height: .16, color: '#4a463f', align: 'center' });
  g2.position.set(-8.84, 3.68, -3.5); g2.rotation.y = Math.PI / 2; ctx.add(g2);
  const g3 = wallText([{ text: '5   Protective Suits', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 2.6, height: .16, color: '#4a463f', align: 'center' });
  g3.position.set(8.84, 3.68, -3.5); g3.rotation.y = -Math.PI / 2; ctx.add(g3);
}
