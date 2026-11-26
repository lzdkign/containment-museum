import * as THREE from 'three';
import { lectern, roomTitle, figure, vitrine, B, M, T, canvasPanel, wallText } from '../common.js';
import { bench } from '../builders.js';
import { mesh } from '../figures.js';

const S = .085; // figure scale for dioramas
const fig = (o, x, z, ry = 0) => { const f = figure(o); f.scale.setScalar(S); f.position.set(x, 0, z); f.rotation.y = ry; return f; };
const levelA = () => ({ encap: true, suit: M.coated(0x9fae3a, .4), gloves: M.rubber(0x2b2f27), boots: M.rubber(0x1a1a1a) });
const ppe = () => ({ suit: M.tyvek(), inflate: 1.14, boots: M.rubber(0xe8e6df), tallBoots: true, gloves: M.rubber(0x6a5a86), apron: M.coated(0xe0dccb), head: ['hood', 'n95', 'goggles'], gearOpts: { color: 0xf1f1ee } });
const radW = () => ({ suit: M.tyvek(), inflate: 1.14, boots: M.tyvek(), tallBoots: true, gloves: M.rubber(0x46628a), head: ['hood', 'fullface'], gearOpts: { color: 0xf1f1ee } });

function backdrop(top, bottom) {
  return canvasPanel(1.86, .72, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, { ppm: 120, frame: false, emissive: .22 });
}
const SCENES = {
  d_reactor() {
    const g = new THREE.Group();
    g.add(B(1.8, .02, 1.0, M.paint(0x6f6a60, .95), 0, .01, 0));
    const c = M.paint(0x9a978d, .85);
    g.add(B(.6, .32, .04, c, -.2, .18, -.3)); g.add(B(.04, .32, .4, c, -.48, .18, -.12)); g.add(B(.04, .2, .4, c, .08, .12, -.12));
    for (let i = 0; i < 4; i++) g.add(B(.02, .02, .4, M.darkMetal(), -.4 + i * .14, .34, -.12));
    for (let i = 0; i < 26; i++) { const r = T.rng(i + 3); g.add(B(.03 + r() * .04, .02 + r() * .03, .03 + r() * .04, M.paint(0x8a8378, .9), -.3 + r() * .6, .02, -.05 + r() * .3)); }
    g.add(B(.02, .7, .02, M.paint(0xb8a23e, .6), .45, .36, -.3)); g.add(B(.55, .02, .02, M.paint(0xb8a23e, .6), .25, .7, -.3));
    g.add(fig(radW(), .3, .2, -.4)); g.add(fig(radW(), .45, .1, -.8)); g.add(fig({ ...radW(), apron: 'lead' }, .15, .3, .2));
    return [g, backdrop('#5c6268', '#2d3034')];
  },
  d_train() {
    const g = new THREE.Group();
    g.add(B(1.8, .02, 1.0, M.paint(0x5d6146, .95), 0, .01, 0)); g.add(B(1.8, .02, .22, M.paint(0x6d675c, .95), 0, .02, -.2));
    for (const z of [-.24, -.16]) g.add(B(1.8, .012, .01, M.steel(), 0, .036, z));
    const tank = (x, tilt) => { const t = new THREE.Group(); t.add(mesh(new THREE.CapsuleGeometry(.055, .3, 8, 20), M.paint(0x2a2b2d, .5, .4), 0, .1, 0, 0, 0, Math.PI / 2)); t.add(B(.32, .03, .08, M.darkMetal(), 0, .04, 0)); t.add(mesh(new THREE.CylinderGeometry(.015, .015, .02, 10), M.paint(0x2a2b2d, .5), 0, .165, 0)); t.position.set(x, .03, -.2); if (tilt) { t.rotation.set(tilt, .4, 0); t.position.set(x, .06, -.05); } return t; };
    g.add(tank(-.62)); g.add(tank(-.22)); g.add(tank(.25, .6));
    g.add(fig(levelA(), .5, .15, -.9)); g.add(fig(levelA(), .62, .25, -1.1));
    const tent = new THREE.Group(); tent.add(B(.2, .1, .14, M.coated(0xb9c0c6, .6), 0, .05, 0)); const roof = mesh(new THREE.CylinderGeometry(.08, .08, .2, 3), M.coated(0xb9c0c6, .6), 0, .12, 0, 0, 0, Math.PI / 2); roof.scale.set(1, 1, .9); tent.add(roof); tent.position.set(-.5, .02, .3); g.add(tent);
    return [g, backdrop('#8f9aa2', '#56605a')];
  },
  d_lab() {
    const g = new THREE.Group();
    g.add(B(1.8, .02, 1.0, M.oakFloor(), 0, .01, 0)); g.add(B(1.8, .5, .03, M.paint(0xc9bfa8, .9), 0, .26, -.48)); g.add(B(.03, .5, 1.0, M.paint(0xbfb59d, .9), -.88, .26, 0));
    g.add(B(.5, .02, .25, M.walnut(), -.35, .2, -.25)); for (const [x, z] of [[-.58, -.35], [-.12, -.35], [-.58, -.15], [-.12, -.15]]) g.add(B(.015, .19, .015, M.walnut(), x, .1, z));
    for (let i = 0; i < 8; i++) g.add(mesh(new THREE.CylinderGeometry(.008, .012, .04, 10), M.glass(), -.55 + i * .06, .23, -.25));
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(.03, .03, .08, 14), M.paint([0x2f4d6e, 0x6b2f2a, 0x3b3b3b][i], .5), .3 + i * .08, .05, -.35));
    g.add(fig({ suit: M.coated(0xb8743a, .45), inflate: 1.15, gloves: M.rubber(0x1d1d1d), boots: M.rubber(0x1a1a1a), tallBoots: true, head: ['hood', 'panoramic'], gearOpts: { color: 0xb8743a, twin: false }, scba: true }, -.1, .1, .4));
    g.add(fig({ suit: M.coated(0xb9bcbc, .55), inflate: 1.12, gloves: M.rubber(0x5c7fa8), boots: M.rubber(0x26292b), tallBoots: true, head: ['hood', 'fullface'], gearOpts: { color: 0xb9bcbc } }, .35, .15, -.5));
    return [g, backdrop('#3a3631', '#25221e')];
  },
  d_ward() {
    const g = new THREE.Group();
    const tile = M.paint(0xcfd6d4, .35); g.add(B(1.8, .02, 1.0, tile, 0, .01, 0)); g.add(B(1.8, .5, .03, M.paint(0xdfe5e3, .7), 0, .26, -.48));
    for (const x of [-.45, .35]) { g.add(B(.22, .06, .42, M.steel(), x, .07, -.18)); g.add(B(.2, .025, .4, M.fabric(0xf2f2ee), x, .11, -.18)); g.add(B(.12, .02, .07, M.fabric(0xffffff), x, .13, -.34)); g.add(B(.006, .2, .006, M.steel(), x + .16, .12, -.32)); g.add(B(.03, .04, .01, M.glass(), x + .16, .21, -.32)); }
    g.add(fig(ppe(), -.2, .1, .5)); g.add(fig(ppe(), .6, .05, -.4));
    return [g, backdrop('#c8d0ce', '#9aa3a1')];
  },
  d_border() {
    const g = new THREE.Group();
    g.add(B(1.8, .02, 1.0, M.paint(0x6b6b66, .9), 0, .01, 0)); g.add(B(1.8, .005, .5, M.paint(0x323335, .85), 0, .022, -.05));
    for (let i = 0; i < 6; i++) g.add(B(.12, .002, .01, M.paint(0xdedbd0, .6), -.75 + i * .3, .026, -.05));
    for (const z of [-.33, .23]) { g.add(B(.06, .4, .1, M.paint(0xc9c7c0, .5), .1, .22, z)); g.add(B(.062, .05, .102, M.paint(0xb8a23e, .5), .1, .32, z)); }
    const truck = new THREE.Group(); truck.add(B(.14, .14, .16, M.paint(0x8e2f27, .5), .3, .09, 0)); truck.add(B(.6, .2, .18, M.paint(0x9aa3a8, .6), -.12, .12, 0)); for (const x of [.3, .05, -.3]) for (const z of [-.08, .08]) truck.add(mesh(new THREE.CylinderGeometry(.03, .03, .02, 14), M.rubber(), x, .03, z, Math.PI / 2)); truck.position.set(-.3, .02, -.05); g.add(truck);
    g.add(B(.2, .22, .16, M.paint(0xe3e1da, .6), .55, .13, .35));
    g.add(fig({ suit: M.fabric(0x2c3443, .9), boots: M.leather(0x1a1a1a), vest: M.fabric(0xa7ad5a, .8), head: ['cap'], gearOpts: { color: 0x2c3443 } }, .35, .3, -.8));
    return [g, backdrop('#a5b2bb', '#7f8a8f')];
  },
};

function diorama(ctx, id, x, z, ry) {
  const v = vitrine(1.9, 1.1, .9, .78, { baseMat: M.plinthCharcoal(), deck: M.plinthGrey() });
  const [scene, bd] = SCENES[id](); scene.position.y = .912; scene.position.z = .02; v.add(scene);
  bd.position.set(0, .9 + .37, -.53); v.add(bd);
  const led = new THREE.Mesh(new THREE.BoxGeometry(1.8, .012, .03), M.emissive(0xfff3e0, 2.2)); led.position.set(0, .9 + .76, .5); v.add(led);
  v.position.set(x, 0, z); v.rotation.y = ry;
  const f = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry));
  ctx.exhibit(id, v, {
    lights: [{ pos: [x + f.x * 1.2, ctx.room.h - .4, z + f.z * 1.2], target: [x, 1.0, z], angle: .4, intensity: 2.2 }],
    stop: [x + f.x * 2.2, z + f.z * 2.2, x, 1.05, z],
  });
  const lp = new THREE.Vector3(x, 0, z).addScaledVector(f, 1.0).add(new THREE.Vector3(Math.cos(ry) * .65, 0, -Math.sin(ry) * .65));
  lectern(ctx, id, lp.x, lp.z, ry, { theme: 'dark' });
}

export default function build(ctx) {
  roomTitle(ctx, 44.84, 3.1, -27.0, -Math.PI / 2, 'Responders at Work', 'Gallery 3', { width: 4.6, size: .4 });
  diorama(ctx, 'd_reactor', 32.6, -41.2, 0);
  diorama(ctx, 'd_train', 37.0, -41.2, 0);
  diorama(ctx, 'd_lab', 41.4, -41.2, 0);
  diorama(ctx, 'd_ward', 44.25, -34.2, -Math.PI / 2);
  diorama(ctx, 'd_border', 44.25, -21.8, -Math.PI / 2);
  const b = bench(2.4); b.position.set(37, 0, -31); ctx.add(b); ctx.collider(35.8, -31.3, 38.2, -30.7);
  const ns = wallText([{ text: '4   Levels of Protection  ↓', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3.2, height: .16, color: '#d6d0c4', align: 'center' });
  ns.position.set(37, 3.68, -18.16); ns.rotation.y = Math.PI; ctx.add(ns);
}
