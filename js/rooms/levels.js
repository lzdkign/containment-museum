import * as THREE from 'three';
import { prop, lectern, roomTitle, figure, B, M, T, canvasPanel, wallText, plinth } from '../common.js';

const LV = [
  { id: 'l_a', L: 'A', x: 42.0, scen: 'Leaking chlorine rail tank', fig: () => figure({ encap: true, suit: M.coated(0x9fae3a, .4), gloves: M.rubber(0x2b2f27, .5), boots: M.rubber(0x1a1a1a, .55), tallBoots: true }) },
  { id: 'l_b', L: 'B', x: 38.8, scen: 'Unidentified liquid spill', fig: () => figure({ suit: M.coated(0xb8743a, .45), inflate: 1.15, neckCovered: true, gloves: M.rubber(0x1d1d1d, .5), gauntlet: true, boots: M.rubber(0x1a1a1a, .55), tallBoots: true, head: ['hood', 'panoramic'], gearOpts: { color: 0xb8743a, twin: false }, scba: true }) },
  { id: 'l_c', L: 'C', x: 35.6, scen: 'Asbestos removal · radiological decontamination', fig: () => figure({ suit: M.coated(0xb9bcbc, .55), inflate: 1.12, neckCovered: true, gloves: M.rubber(0x5c7fa8, .5), boots: M.rubber(0x26292b, .55), tallBoots: true, head: ['hood', 'fullface'], gearOpts: { color: 0xb9bcbc } }) },
  { id: 'l_d', L: 'D', x: 32.4, scen: 'Support work in the cold zone', fig: () => figure({ suit: M.fabric(0x2f3a4f, .9), boots: M.leather(0x3a2a1c), gloves: M.leather(0x8a6a44), head: ['hardhat'], gearOpts: { color: 0xe9e6df }, vest: M.fabric(0xa7ad5a, .8) }) },
];

function chart(g, W, H) {
  g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, W, H); const u = W / 100;
  g.fillStyle = '#6e675b'; g.font = `600 ${u * 1.9}px ${T.SANS}`; T.spaced(g, u * .35); g.fillText('US EPA / OSHA LEVELS OF PROTECTION', u * 5, u * 6); T.spaced(g, 0);
  g.fillStyle = '#1f1e1b'; g.font = `400 ${u * 5}px ${T.SERIF}`; g.fillText('Choosing the Right Level', u * 5, u * 12.5);
  const cols = ['Level', 'Breathing', 'Skin', 'Eyes', 'Typical use'], cx = [5, 17, 38, 59, 72];
  g.fillStyle = '#6e675b'; g.font = `600 ${u * 1.7}px ${T.SANS}`; T.spaced(g, u * .25); cols.forEach((c, i) => g.fillText(c.toUpperCase(), u * cx[i], u * 20)); T.spaced(g, 0);
  const rows = [['A', 4, 4, 4, 'Unknown or extreme vapour hazard'], ['B', 4, 2.5, 3, 'Unknown substance, splash risk'], ['C', 2, 2, 3, 'Known contaminant, filtered air'], ['D', 0, 1, 1, 'No airborne or skin hazard']];
  rows.forEach((r, i) => {
    const y = u * 24 + i * u * 8;
    g.fillStyle = '#d8d3c8'; g.fillRect(u * 5, y - u * .6, u * 90, 1.5);
    g.fillStyle = '#1f1e1b'; g.font = `400 ${u * 5}px ${T.SERIF}`; g.fillText(r[0], u * 5, y + u * 5.2);
    [1, 2, 3].forEach((k, j) => { for (let d = 0; d < 4; d++) { g.fillStyle = d < r[k] ? '#2b2925' : '#dcd7cc'; if (d + .5 === r[k]) g.fillStyle = '#8f897d'; g.beginPath(); g.arc(u * (cx[j + 1] + 1.4 + d * 3.4), y + u * 3.4, u * 1.15, 0, 6.28); g.fill(); } });
    g.fillStyle = '#34312c'; g.font = `400 ${u * 1.85}px ${T.SANS}`; g.fillText(r[4], u * 72, y + u * 4);
  });
}

export default function build(ctx) {
  const h = ctx.room.h, zP = -3.0;
  roomTitle(ctx, 44.84, 3.75, -9, -Math.PI / 2, 'Levels of Protection', 'Gallery 4', { width: 4.6, size: .4, dark: false });
  const plat = plinth(12.2, 2.0, .3, M.plinthWhite()); plat.position.set(37.2, 0, zP); ctx.add(plat); ctx.collider(31.1, zP - 1, 43.3, zP + 1);
  ctx.shadow(37.2, zP, 1.2, .303, 6);
  for (const lv of LV) {
    const f = lv.fig(); f.position.set(lv.x, .3, zP); f.rotation.y = Math.PI;
    ctx.exhibit(lv.id, f, {
      collide: false,
      lights: [{ pos: [lv.x, h - .4, zP - 2.6], target: [lv.x, 1.3, zP], angle: .3, intensity: 1.8 }],
      stop: [lv.x, zP - 4.2, lv.x, 1.3, zP],
    });
    const big = wallText([{ text: 'Level ' + lv.L, size: .5 }], { width: 2.6, height: .62, color: '#24231f', align: 'center' });
    big.position.set(lv.x, 3.55, -.16); big.rotation.y = Math.PI; ctx.add(big);
    const sc = wallText([{ text: 'Scenario', size: .07, font: 'sans', weight: 600, spacing: .25, upper: true, color: '#7a7367', gap: 1.6 }, ...T.wrapText({ measureText: s => ({ width: s.length * .055 }) }, lv.scen, 2.6).map(t => ({ text: t, size: .1, font: 'sans', weight: 400, gap: 1.3 }))], { width: 2.6, height: .42, color: '#34312c', align: 'center' });
    sc.position.set(lv.x, 2.9, -.16); sc.rotation.y = Math.PI; ctx.add(sc);
    lectern(ctx, lv.id, lv.x - .7, zP - 1.45, Math.PI);
  }
  // scenario props on the platform (CC0 models)
  ctx.add(prop('industrial_pastic_container', 39.75, .3, -2.55, -.4, .8));
  ctx.add(prop('WetFloorSign_01', 38.0, .3, -3.55, .5));
  ctx.add(prop('bleach_bottle', 36.35, .3, -3.35, .3)); ctx.add(prop('bleach_bottle', 36.5, .3, -3.2, -.6));
  ctx.add(prop('medical_box', 33.2, .3, -3.45, -.25, .8));
  ctx.add(prop('plastic_jerrycan', 31.7, .3, -2.75, .6));
  ctx.add(prop('metal_jerrycan_green', 42.85, .3, -2.6, -.5));
  ctx.light({ pos: [37.2, h - .4, -1.6], target: [37.2, 3.3, -.2], angle: .9, intensity: .45, fixture: false });
  const ch = canvasPanel(4.4, 2.8, chart, { ppm: 360 }); ch.position.set(44.83, 1.9, -9); ch.rotation.y = -Math.PI / 2; ctx.add(ch);
  ctx.exhibitBox('l_chart', new THREE.Box3(new THREE.Vector3(44.75, .5, -11.2), new THREE.Vector3(44.9, 3.3, -6.8)));
  ctx.marker('l_chart', 44.83, .5, -6.6, -Math.PI / 2);
  ctx.stop('l_chart', 41.0, -9, 44.8, 1.9, -9);
  for (const z of [-10.3, -7.7]) ctx.light({ pos: [42.6, h - .4, z], target: [44.8, 1.9, z], angle: .5, intensity: 1.0 });
  const ns = wallText([{ text: '5   Protective Suits  →', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3, height: .16, color: '#4a463f', align: 'center' });
  ns.position.set(29.16, 3.68, -9); ns.rotation.y = Math.PI / 2; ctx.add(ns);
}
