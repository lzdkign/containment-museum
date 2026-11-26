import * as THREE from 'three';
import { lectern, roomTitle, figure, figureCase, objectCase, bustOn, B, RB, M, T, canvasPanel, wallText, plinth } from '../common.js';
import { mesh, tube } from '../figures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function babyHelmet() {
  const g = new THREE.Group(), canvas = M.coated(0x4b4a3f, .7);
  g.add(RB(.56, .3, .32, .1, canvas, 0, .17, 0));
  g.add(RB(.6, .04, .36, .015, M.darkMetal(), 0, .02, 0));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(.24, .13), M.visor()); win.position.set(-.1, .2, .162); win.castShadow = false; g.add(win);
  g.add(B(.26, .015, .01, M.darkMetal(), -.1, .272, .162)); g.add(B(.26, .015, .01, M.darkMetal(), -.1, .132, .162));
  // bellows pump
  for (let i = 0; i < 6; i++) g.add(mesh(new THREE.CylinderGeometry(.06, .06, .02, 18), M.leather(0x5b4128), .42, .05 + i * .028, .05));
  g.add(B(.14, .015, .14, M.walnut(), .42, .21, .05));
  tube(g, [V(.42, .12, .05), V(.36, .14, .1), V(.29, .17, .08)], .012, M.rubber(0x262626));
  return g;
}
function cdv700() {
  const g = new THREE.Group(), y = M.paint(0xc8a634, .5);
  g.add(RB(.26, .12, .12, .015, y, 0, .06, 0)); g.add(mesh(new THREE.TorusGeometry(.06, .01, 8, 20, Math.PI), M.darkMetal(), 0, .12, 0));
  const face = new THREE.Mesh(new THREE.CircleGeometry(.03, 24), M.paint(0xeeeae0, .4)); face.position.set(-.06, .07, .061); g.add(face);
  const probe = mesh(new THREE.CylinderGeometry(.015, .015, .16, 12), M.steel(), .2, .02, .05, 0, 0, Math.PI / 2); g.add(probe);
  tube(g, [V(.13, .04, 0), V(.17, .02, .03), V(.12, .02, .05)], .005, M.rubber());
  return g;
}
function waterDrum() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.13, .13, .34, 28), M.paint(0x5f6a52, .55, .4), 0, .17, 0));
  for (const y of [.06, .28]) g.add(mesh(new THREE.TorusGeometry(.131, .006, 6, 28), M.paint(0x515a46, .5, .5), 0, y, 0, Math.PI / 2));
  const lbl = canvasPanel(.16, .1, (c, W, H) => { c.fillStyle = '#e3dcc4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2b2a26'; c.font = `700 ${H * .2}px ${T.SANS}`; c.textAlign = 'center'; c.fillText('CIVIL DEFENSE', W / 2, H * .32); c.font = `500 ${H * .15}px ${T.SANS}`; c.fillText('DRINKING WATER', W / 2, H * .58); c.fillText('17½ GALLONS', W / 2, H * .82); }, { ppm: 1600, frame: false });
  lbl.position.set(0, .18, .132); g.add(lbl);
  return g;
}
const soldier = M.fabric(0x6f6548, .92), camo = M.fabric(0x5d6347, .9), jslist = M.fabric(0x4e573c, .9);

export default function build(ctx) {
  const N = -17.85, S = -.15;
  roomTitle(ctx, 28.84, 2.9, -14.6, -Math.PI / 2, 'Protective Suits Through History', 'Gallery 5', { width: 5.4, size: .4, dark: true });
  const intro = wallText([{ text: 'From improvised flannel hoods in 1915 to today’s', size: .095, font: 'sans', weight: 300 }, { text: 'breathable CBRN ensembles. Begin at the right.', size: .095, font: 'sans', weight: 300 }], { width: 5.4, height: .3, color: '#d9d3c7' });
  intro.position.set(28.84, 2.05, -14.6); intro.rotation.y = -Math.PI / 2; ctx.add(intro);
  ctx.light({ pos: [26.6, ctx.room.h - .4, -14.6], target: [28.8, 2.6, -14.6], angle: .5, intensity: 1.2 });

  // ---- North row (chronological, right to left from the east entrance) ----
  const zN = N + .45;
  objectCase(ctx, 's_ww1a', 26.0, zN, 0, [
    bustOn(['phHood'], { mica: true, hoodColor: 0x7d7660 }, -.5, 0, .3),
    bustOn(['phHood'], { valve: true, hoodColor: 0x6c6650 }, .45, 0, .3),
  ], { number: 1 });
  objectCase(ctx, 's_ww1b', 23.2, zN, 0, [
    (() => { const b = bustOn(['gasmask'], { hose: true, maskMat: M.rubber(0x3a3a34, .6), rim: M.brass() }, -.5, 0, .3); return b; })(),
    (() => { const b = bustOn(['gasmask'], { canister: 'front', maskMat: M.leather(0x6a4b30), rim: M.darkMetal(), canMat: M.paint(0x55524a, .5, .6) }, .45, 0, .3); return b; })(),
  ], { number: 2 });
  objectCase(ctx, 's_ww2', 20.4, zN, 0, [
    bustOn(['gasmask'], { canister: 'front', maskMat: M.rubber(0x1d1d1d, .5), rim: M.steel(), canMat: M.paint(0x30363a, .4, .6) }, -.6, 0, .3),
    (() => { const b = babyHelmet(); b.position.set(.38, 0, 0); return b; })(),
  ], { number: 3 });
  const zNT = N + .6;
  figureCase(ctx, 's_ww2cape', 17.9, zNT, 0, [figure({ suit: soldier, boots: M.leather(0x231c16), head: ['gasmask', 'brodie'], gearOpts: { hose: true, maskMat: M.rubber(0x2a2a26) }, cape: M.coated(0x6b6748, .55), bag: 0x6f6548 })], { number: 4 });
  figureCase(ctx, 's_ozk', 15.6, zNT, 0, [figure({ suit: soldier, coat: M.coated(0x55603f, .5), legs: M.coated(0x55603f, .5), boots: M.coated(0x4d573a, .5), tallBoots: true, gloves: M.rubber(0x4d573a, .55), gauntlet: true, head: ['gp5'], gearOpts: { rubColor: 0x3b3f36 } })], { number: 5 });
  figureCase(ctx, 's_l1', 13.3, zNT, 0, [figure({ suit: M.coated(0x5a6147, .55), inflate: 1.12, boots: M.coated(0x4f5640, .5), tallBoots: true, gloves: M.rubber(0x3d4234, .55), gauntlet: true, head: ['gp5', 'hood'], gearOpts: { color: 0x5a6147, rubColor: 0x2f322c } })], { number: 6 });

  // ---- MOPP progression platform ----
  const plat = new THREE.Group(); plat.add(plinth(11.2, 1.7, .24, M.plinthCharcoal()));
  const mopp = [
    { suit: camo, boots: M.leather(0x1e1a17), head: ['kevlar'], hipBag: 0x5d6347 },
    { suit: jslist, inflate: 1.1, boots: M.leather(0x1e1a17), head: ['kevlar'], hipBag: 0x5d6347 },
    { suit: jslist, inflate: 1.1, boots: M.rubber(0x1a1a1a, .6), tallBoots: true, head: ['kevlar'], hipBag: 0x5d6347 },
    { suit: jslist, inflate: 1.1, boots: M.rubber(0x1a1a1a, .6), tallBoots: true, head: ['panoramic', 'hood', 'kevlar'], gearOpts: { color: 0x4e573c }, hideHead: false },
    { suit: jslist, inflate: 1.1, boots: M.rubber(0x1a1a1a, .6), tallBoots: true, gloves: M.rubber(0x141414, .5), gauntlet: true, head: ['panoramic', 'hood', 'kevlar'], gearOpts: { color: 0x4e573c } },
  ];
  mopp.forEach((o, i) => {
    const f = figure(o); f.position.set(-4.6 + i * 2.3, .24, 0); plat.add(f);
    const num = canvasPanel(.34, .2, (c, W, H) => { c.fillStyle = '#232324'; c.fillRect(0, 0, W, H); c.fillStyle = '#ece7dc'; c.font = `400 ${H * .5}px ${T.SERIF}`; c.textAlign = 'center'; c.fillText(String(i), W / 2, H * .62); c.fillStyle = '#a69f92'; c.font = `600 ${H * .15}px ${T.SANS}`; c.fillText('MOPP', W / 2, H * .9); }, { ppm: 900, frame: false });
    num.position.set(-4.6 + i * 2.3, .125, .852); plat.add(num);
  });
  plat.position.set(19.2, 0, -9.2);
  ctx.exhibit('s_mopp', plat, {
    lights: [{ pos: [16.0, ctx.room.h - .4, -6.6], target: [16, 1.2, -9.2], angle: .45, intensity: 1.5 }, { pos: [22.4, ctx.room.h - .4, -6.6], target: [22.4, 1.2, -9.2], angle: .45, intensity: 1.5 }],
    stop: [19.2, -5.0, 19.2, 1.2, -9.2],
  });
  lectern(ctx, 's_mopp', 19.2, -7.75, 0, { number: 7 });

  // ---- South row (faces north) ----
  const zS = S - .45, zST = S - .6, R = Math.PI;
  objectCase(ctx, 's_m17', 26.0, zS, R, [
    bustOn(['m17'], {}, .55, 0, .3),
    (() => { const g = cdv700(); g.position.set(-.05, 0, .1); return g; })(),
    (() => { const g = waterDrum(); g.position.set(-.65, 0, 0); g.rotation.y = Math.PI; return g; })(),
  ], { number: 8 });
  figureCase(ctx, 's_liq', 23.4, zST, R, [figure({ suit: M.fabric(0xe9e6dc, .95), boots: M.rubber(0x262624, .6), tallBoots: true, gloves: M.fabric(0xdedad0), head: ['cap', 'lepestok'], apron: 'lead', dosimeter: true })], { number: 9 });
  figureCase(ctx, 's_fuku', 21.2, zST, R, [figure({ suit: M.tyvek(), inflate: 1.14, neckCovered: true, boots: M.tyvek(), tallBoots: true, gloves: M.rubber(0x46628a, .5), tape: M.paint(0xb9b39d, .6), head: ['hood', 'fullface'], gearOpts: { color: 0xf1f1ee }, dosimeter: true })], { number: 10 });
  figureCase(ctx, 's_ebola', 19.0, zST, R, [figure({ suit: M.tyvek(), inflate: 1.14, boots: M.rubber(0xe8e6df, .45), tallBoots: true, gloves: M.rubber(0x6a5a86, .5), gauntlet: true, apron: M.coated(0xe0dccb, .45), head: ['hood', 'n95', 'goggles'], gearOpts: { color: 0xf1f1ee } })], { number: 11 });
  figureCase(ctx, 's_covid', 16.8, zST, R, [figure({ suit: M.fabric(0x5b7d86, .9), gown: M.fabric(0xa8c0cc, .85), gloves: M.rubber(0x6c8fc0, .5), boots: M.leather(0x2a2a2a), head: ['paprHood'], papr: true, belt: M.blackSatin() })], { number: 12 });
  figureCase(ctx, 's_cbrn', 14.6, zST, R, [figure({ suit: jslist, inflate: 1.12, boots: M.rubber(0x161616, .6), tallBoots: true, gloves: M.rubber(0x141414, .5), gauntlet: true, head: ['panoramic', 'hood'], gearOpts: { color: 0x4b553d } })], { number: 13 });

  // ---- West wall: related technologies ----
  figureCase(ctx, 's_eod', 9.75, -14.2, Math.PI / 2, [figure({ suit: M.fabric(0x4a5040, .85), inflate: 1.32, padding: true, boots: M.leather(0x1c1a18), gloves: M.fabric(0x3d4236), head: ['eod'] })], { number: 14 });
  figureCase(ctx, 's_navy', 9.75, -10.4, Math.PI / 2, [figure({ suit: M.coated(0x9a8b62, .6), inflate: 1.12, boots: M.rubber(0x161616, .6), tallBoots: true, gloves: M.leather(0x4a3424), gauntlet: true, head: ['firehelmet'], scba: true })], { number: 15 });

  const ns = wallText([{ text: '←   Entrance Hall', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 2.6, height: .16, color: '#e2ddd2', align: 'center' });
  ns.position.set(9.16, 3.68, -3.5); ns.rotation.y = Math.PI / 2; ctx.add(ns);
}
