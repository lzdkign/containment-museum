import * as THREE from 'three';
import { prop, lectern, roomTitle, B, RB, M, T, canvasPanel, wallText, plinth, priceTag } from '../common.js';
import { mesh } from '../figures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function duck() {
  const g = new THREE.Group(), y = M.coated(0xe9c43a, .35), suit = M.coated(0x9fae3a, .45);
  g.add(mesh(new THREE.SphereGeometry(.05, 24, 16), suit, 0, .045, 0, 0, 0, 0, [1.25, .85, 1]));
  g.add(mesh(new THREE.SphereGeometry(.036, 20, 14), y, .035, .105, 0));
  g.add(mesh(new THREE.ConeGeometry(.012, .03, 12), M.coated(0xc97a2e, .4), .075, .1, 0, 0, 0, -Math.PI / 2, [1, 1, .5]));
  g.add(mesh(new THREE.SphereGeometry(.047, 20, 14), M.visor(), .037, .105, 0));
  g.add(mesh(new THREE.SphereGeometry(.02, 12, 8), suit, -.06, .07, 0, 0, 0, 0, [1, .6, 1]));
  return g;
}
function globe() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.055, .065, .045, 32), M.walnut(), 0, .0225, 0));
  g.add(B(.07, .006, .05, M.plinthWhite(), 0, .05, 0));
  const arch = mesh(new THREE.TorusGeometry(.03, .005, 8, 24, Math.PI), M.paint(0xd7dadc, .4, .6), 0, .05, 0, 0, 0, 0, [1, .85, 1]); arch.scale.z = 4; g.add(arch);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(.058, 32, 24), M.glass()); glass.position.y = .1; glass.castShadow = false; g.add(glass);
  const r = T.rng(5); for (let i = 0; i < 14; i++) g.add(mesh(new THREE.SphereGeometry(.002, 4, 4), M.plinthWhite(), (r() - .5) * .07, .06 + r() * .07, (r() - .5) * .07));
  return g;
}
function atom() {
  const g = new THREE.Group(), soft = (c) => M.fabric(c, 1);
  const r = T.rng(3); for (let i = 0; i < 9; i++) g.add(mesh(new THREE.SphereGeometry(.022, 14, 10), soft(i % 2 ? 0xa65a48 : 0x8d8f92), (r() - .5) * .04, .07 + (r() - .5) * .04, (r() - .5) * .04));
  for (let k = 0; k < 3; k++) { const o = new THREE.Group(); o.add(new THREE.Mesh(new THREE.TorusGeometry(.075, .006, 8, 40), soft(0xe8e2d4))); o.add(mesh(new THREE.SphereGeometry(.013, 12, 8), soft(0x4f6b8a), .075, 0, 0)); o.position.y = .07; o.rotation.set(Math.PI / 2 + k * 1.05, k * .7, 0); g.add(o); }
  return g;
}
function mug(col = 0xf1eee6) {
  const g = new THREE.Group(), m = M.paint(col, .25);
  g.add(mesh(new THREE.CylinderGeometry(.042, .04, .1, 28, 1, true), m, 0, .05, 0)); g.add(mesh(new THREE.CircleGeometry(.04, 24), m, 0, .001, 0, -Math.PI / 2));
  g.add(mesh(new THREE.TorusGeometry(.026, .007, 8, 20, Math.PI), m, .042, .05, 0, 0, 0, -Math.PI / 2));
  return g;
}
const TITLES = [['The Gas Mask', 'A History'], ['Chernobyl', 'Field Guide'], ['Atoms for', 'Little Ones'], ['Meltdown', 'Engineering Disaster'], ['Protective', 'Clothing']];
const coverMats = TITLES.map(([a, b], i) => {
  const c = T.makeCanvas(256, 360), g = c.getContext('2d');
  const bg = ['#2c3a3a', '#e6e0d2', '#9b4b36', '#1f1f22', '#c9b88a'][i], ink = i === 1 || i === 4 ? '#1f1e1b' : '#f2ede2';
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360); g.fillStyle = ink; g.font = `400 34px ${T.SERIF}`; g.textAlign = 'center'; g.fillText(a, 128, 120); g.font = `italic 400 24px ${T.SERIF}`; g.fillText(b, 128, 160);
  g.fillRect(98, 190, 60, 2); g.font = `600 13px ${T.SANS}`; g.fillText('CONTAINMENT PRESS', 128, 330);
  const t = T.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: .6 });
});
function shelving(w = 3, h = 2.4, d = .42, fill) {
  const g = new THREE.Group(), oak = M.oak();
  for (const x of [-w / 2 + .02, w / 2 - .02]) g.add(B(.04, h, d, oak, x, h / 2, 0));
  g.add(B(w, h, .02, M.plinthWhite(), 0, h / 2, -d / 2 + .01));
  g.add(B(w, .1, d, M.oak(), 0, .05, 0));
  const ys = [.1, .55, 1.0, 1.45, 1.9, 2.35];
  ys.forEach((y, i) => { g.add(B(w - .08, .03, d - .02, oak, 0, y + .015, .01)); if (fill && i < ys.length - 1) fill(g, y + .03, i, w, d); });
  g.add(B(w - .08, .025, .03, M.emissive(0xfff4e2, 1.2), 0, 2.38, d / 2 - .04));
  return g;
}
function books(g, y, i, w, d) {
  const r = T.rng(i * 9 + 1), spines = [0x2c3a3a, 0xe6e0d2, 0x9b4b36, 0x1f1f22, 0xc9b88a, 0x5d6a72, 0x7a6a58];
  let x = -w / 2 + .1;
  while (x < w / 2 - .4) {
    if (r() < .18) { const k = (r() * coverMats.length) | 0; const c = new THREE.Mesh(new THREE.PlaneGeometry(.17, .24), coverMats[k]); c.position.set(x + .09, y + .125, .04); c.rotation.x = -.08; c.userData.noBatch = true; c.castShadow = false; g.add(c); g.add(B(.17, .24, .025, M.paint(spines[k], .6), x + .09, y + .12, .025)); x += .22; continue; }
    const bw = .025 + r() * .03, bh = .2 + r() * .08; g.add(B(bw, bh, .17, M.paint(spines[(r() * spines.length) | 0], .6), x + bw / 2, y + bh / 2, 0)); x += bw + .003;
  }
}
function mugs(g, y, i, w) { for (let k = 0; k < 9; k++) { const m = mug(k % 3 === 0 ? 0x2b2b2d : 0xf1eee6); m.position.set(-w / 2 + .25 + k * .3, y, .02); g.add(m); } }
function boxes(g, y, i, w) { const r = T.rng(i + 40); for (let k = 0; k < 6; k++) { const bw = .25 + r() * .12; g.add(B(bw, .16 + r() * .1, .26, M.paint([0xe9e5dc, 0x2f3a3f, 0xb7ab92][k % 3], .6), -w / 2 + .3 + k * .44, y + .1, 0)); } }
function tshirt(col) {
  const s = new THREE.Shape(); s.moveTo(-.12, 0); s.lineTo(.12, 0); s.lineTo(.12, .42); s.lineTo(.26, .34); s.lineTo(.3, .4); s.lineTo(.15, .54); s.lineTo(.05, .55); s.quadraticCurveTo(0, .5, -.05, .55); s.lineTo(-.15, .54); s.lineTo(-.3, .4); s.lineTo(-.26, .34); s.lineTo(-.12, .42); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }); geo.translate(0, -.55, 0);
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, M.fabric(col, .95)));
  g.add(mesh(new THREE.TorusGeometry(.05, .004, 6, 16, Math.PI), M.darkMetal(), 0, .03, .01));
  return g;
}

function audioPost(ctx, id, x, z, ry) {
  const g = new THREE.Group(); g.add(B(.05, .95, .05, M.darkMetal(), 0, .475, 0)); g.add(B(.22, .012, .22, M.darkMetal(), 0, .006, 0));
  g.position.set(x, 0, z); g.rotation.y = ry; ctx.add(g); ctx.collider(x - .12, z - .12, x + .12, z + .12);
  ctx.marker(id, x + Math.sin(ry) * .026, .86, z + Math.cos(ry) * .026, ry);
}

export default function build(ctx) {
  const h = ctx.room.h;
  const sign = wallText([{ text: 'Museum Store', size: .46, gap: 1.1 }, { text: 'Books · Gifts · Souvenirs', size: .1, font: 'sans', weight: 500, spacing: .25, upper: true, color: '#7a7367' }], { width: 5, height: .72, color: '#24231f', align: 'center' });
  sign.position.set(-22.84, 3.15, -9); sign.rotation.y = Math.PI / 2; ctx.add(sign);
  ctx.light({ pos: [-20.6, h - .3, -9], target: [-22.8, 3.1, -9], angle: .6, intensity: 1.2 });
  // north wall shelving: books and mugs
  const s1 = shelving(3, 2.4, .42, books); s1.position.set(-20.6, 0, -17.6); ctx.exhibit('shop_books', s1, { light: { pos: [-20.6, h - .3, -15.6], target: [-20.6, 1.2, -17.6], angle: .6, intensity: 1.1 }, stop: [-20.6, -14.6, -20.6, 1.3, -17.6] });
  const s2 = shelving(3, 2.4, .42, books); s2.position.set(-17.4, 0, -17.6); ctx.add(s2); ctx.collider(-18.9, -17.85, -15.9, -17.35);
  const s3 = shelving(3, 2.4, .42, mugs); s3.position.set(-14.2, 0, -17.6); ctx.exhibit('shop_mug', s3, { light: { pos: [-14.2, h - .3, -15.6], target: [-14.2, 1.2, -17.6], angle: .6, intensity: 1.1 }, stop: [-14.2, -14.8, -14.2, 1.3, -17.6] });
  const s4 = shelving(3, 2.4, .42, boxes); s4.position.set(-22.6, 0, -14.2); s4.rotation.y = Math.PI / 2; ctx.add(s4); ctx.collider(-22.85, -15.7, -22.35, -12.7);
  const s5 = shelving(3, 2.4, .42, books); s5.position.set(-22.6, 0, -4.4); s5.rotation.y = Math.PI / 2; ctx.add(s5); ctx.collider(-22.85, -5.9, -22.35, -2.9);
  ctx.light({ pos: [-20.6, h - .3, -14.2], target: [-22.6, 1.2, -14.2], angle: .6, intensity: .9 });
  ctx.light({ pos: [-20.6, h - .3, -4.4], target: [-22.6, 1.2, -4.4], angle: .6, intensity: .9 });

  // display tables
  const table = (x, z) => { const t = new THREE.Group(); t.add(B(1.9, .05, .95, M.oak(), 0, .8, 0)); t.add(B(1.7, .76, .75, M.plinthWhite(), 0, .39, 0)); t.position.set(x, 0, z); ctx.add(t); ctx.collider(x - .95, z - .48, x + .95, z + .48); return .825; };
  const ty = table(-17.8, -11.6);
  const ducks = new THREE.Group(); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const d = duck(); d.position.set(-.75 + j * .14, 0, -.22 + i * .15); d.rotation.y = .3 * (j - 1.5); ducks.add(d); }
  const pt1 = priceTag('$12'); pt1.position.set(-.55, .025, .33); pt1.rotation.x = -.5; ducks.add(pt1);
  ducks.position.set(-17.8, ty, -11.6); ctx.exhibit('shop_duck', ducks, { collide: false, light: { pos: [-18.3, h - .3, -10.4], target: [-18.3, .85, -11.6], angle: .35, intensity: 1.3 }, stop: [-18.3, -9.7, -18.3, .9, -11.6] });
  const globes = new THREE.Group(); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const gb = globe(); gb.position.set(.2 + j * .18, 0, -.15 + i * .22); globes.add(gb); }
  const pt2 = priceTag('$28'); pt2.position.set(.4, .025, .34); pt2.rotation.x = -.5; globes.add(pt2);
  globes.position.set(-17.8, ty, -11.6); ctx.exhibit('shop_globe', globes, { collide: false, light: { pos: [-17.3, h - .3, -10.4], target: [-17.3, .9, -11.6], angle: .35, intensity: 1.3 }, stop: [-17.0, -9.7, -17.3, .9, -11.6] });
  const ty2 = table(-17.8, -6.4);
  const plush = new THREE.Group(); for (let j = 0; j < 4; j++) { const a = atom(); a.position.set(-.7 + j * .2, 0, -.1 + (j % 2) * .12); plush.add(a); }
  for (let k = 0; k < 10; k++) plush.add(mesh(new THREE.CylinderGeometry(.008, .008, .09, 10), M.paint(0x33363a, .4, .5), .25 + (k % 5) * .05, .01, .1 + (k / 5 | 0) * .05, 0, 0, Math.PI / 2));
  plush.add(mesh(new THREE.CylinderGeometry(.13, .1, .05, 32, 1, true), M.walnut(), .35, .025, .12));
  const pt3 = priceTag('$18'); pt3.position.set(-.4, .025, .35); pt3.rotation.x = -.5; plush.add(pt3);
  const pt4 = priceTag('$9'); pt4.position.set(.35, .025, .37); pt4.rotation.x = -.5; plush.add(pt4);
  plush.position.set(-17.8, ty2, -6.4); ctx.exhibit('shop_plush', plush, { collide: false, light: { pos: [-17.8, h - .3, -5.2], target: [-17.8, .85, -6.4], angle: .45, intensity: 1.3 }, stop: [-17.8, -4.4, -17.8, .9, -6.4] });

  // T-shirt wall (south)
  const rail = new THREE.Group(); rail.add(B(4.6, .03, .03, M.steel(), 0, 1.9, .25));
  for (const x of [-2.3, 2.3]) rail.add(B(.03, .03, .3, M.steel(), x, 1.9, .1));
  ['#2b2b2d', '#e9e5dc', '#5d6a5a', '#2b2b2d', '#b9ab8e', '#e9e5dc', '#3b4652'].forEach((c, i) => { const t = tshirt(new THREE.Color(c).getHex()); t.position.set(-1.95 + i * .65, 1.88, .25); t.rotation.y = -.35; rail.add(t); });
  rail.position.set(-16.8, 0, -.4); rail.rotation.y = Math.PI; ctx.add(rail); ctx.collider(-19.2, -.9, -14.4, -.15);
  ctx.light({ pos: [-16.8, h - .3, -2.2], target: [-16.8, 1.6, -.3], angle: .6, intensity: 1.0 });

  // postcard spinner
  const sp = new THREE.Group(); sp.add(mesh(new THREE.CylinderGeometry(.25, .28, .03, 32), M.darkMetal(), 0, .015, 0)); sp.add(mesh(new THREE.CylinderGeometry(.015, .015, 1.7, 10), M.darkMetal(), 0, .85, 0));
  const r = T.rng(8), cards = ['#c9c2b2', '#7a8a8f', '#a99d83', '#d9d3c6', '#5e6a63', '#b8a98e'];
  for (let k = 0; k < 4; k++) for (let row = 0; row < 4; row++) for (let c = 0; c < 2; c++) {
    const card = new THREE.Mesh(new THREE.BoxGeometry(.105, .15, .003), M.paint(new THREE.Color(cards[(r() * cards.length) | 0]).getHex(), .7));
    const a = k * Math.PI / 2; card.position.set(Math.sin(a) * .09 + Math.cos(a) * (c - .5) * .12, .65 + row * .25, Math.cos(a) * .09 - Math.sin(a) * (c - .5) * .12); card.rotation.set(-.08, a, 0); sp.add(card);
  }
  const pt5 = priceTag('$2', .06, .035); pt5.position.set(0, 1.75, .1); sp.add(pt5);
  sp.position.set(-13.0, 0, -8.2); ctx.exhibit('shop_cards', sp, { light: { pos: [-12.0, h - .3, -8.2], target: [-13, 1.0, -8.2], angle: .45, intensity: 1.2 }, stop: [-11.6, -6.6, -13, 1.0, -8.2] });

  // register counter
  for (const [x, z] of [[-22.3, -.9]]) { ctx.add(prop('potted_plant_02', x, 0, z, x, 1.5)); ctx.collider(x - .45, z - .45, x + .45, z + .45); }
  const ctr = new THREE.Group(); ctr.add(B(.75, 1.0, 2.6, M.oak(), 0, .5, 0)); ctr.add(B(.85, .04, 2.7, M.paint(0xf2efe9, .3), 0, 1.02, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.28, .2), M.emissive(0xd8e0e6, .5)); scr.position.set(.0, 1.25, -.6); scr.rotation.y = -Math.PI / 2 + .4; ctr.add(scr);
  ctr.add(mesh(new THREE.CylinderGeometry(.02, .05, .16, 12), M.blackSatin(), .05, 1.1, -.6));
  ctr.add(RB(.08, .02, .14, .006, M.blackSatin(), -.25, 1.05, -.1));
  for (let i = 0; i < 4; i++) ctr.add(B(.3, .004, .38, M.paint(0xe9e5dc, .8), .15, 1.045 + i * .005, .6));
  ctr.position.set(-11.0, 0, -13.2); ctx.add(ctr); ctx.collider(-11.45, -14.55, -10.55, -11.85);
  const rs = wallText([{ text: 'Pay Here', size: .09, font: 'sans', weight: 500, spacing: .2, upper: true }], { width: 1.2, height: .13, color: '#6f675a', align: 'center' });
  rs.position.set(-11.39, .78, -13.2); rs.rotation.y = -Math.PI / 2; ctx.add(rs);
  ctx.light({ pos: [-12.6, h - .3, -13.2], target: [-11, 1.0, -13.2], angle: .5, intensity: 1.0 });
  ctx.marker('shop_duck', -18.3, .6, -11.6 + .377, 0);
  ctx.marker('shop_globe', -17.3, .6, -11.6 + .377, 0);
  ctx.marker('shop_plush', -17.8, .6, -6.4 + .377, 0);
  audioPost(ctx, 'shop_books', -21.9, -16.6, 0);
  audioPost(ctx, 'shop_mug', -12.5, -16.6, 0);
  audioPost(ctx, 'shop_cards', -13.0, -7.6, 0);
  // recessed downlights (visual)
  for (let x = -21; x <= -11; x += 3.3) for (let z = -15; z <= -2; z += 4.3) { const d = new THREE.Mesh(new THREE.CircleGeometry(.07, 20), M.emissive(0xfff4e6, 2)); d.rotation.x = Math.PI / 2; d.position.set(x, h - .005, z); ctx.add(d); }
}

