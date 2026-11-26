// Gallery 8 · Vintage Hazmat Suits: a grouped row of historic suits with narrated placards.
import * as THREE from 'three';
import { figureCase, roomTitle, figure, M, wallText, B } from '../common.js';

export default function build(ctx) {
  const X0 = ctx.room.x0, X1 = ctx.room.x1, zN = ctx.room.z0 + .75;
  const t = wallText([{ text: 'THE OLD SUITS', size: .3, font: 'sans', weight: 600, spacing: .22 }, { text: 'Early protective clothing · 1910s–1980s', size: .13, font: 'sans', weight: 400, gap: .06 }], { width: 6, height: .62, color: '#efe9dc', align: 'center' });
  t.position.set(-16, 3.3, ctx.room.z0 + .2); ctx.add(t);
  roomTitle(ctx, X0 + .16, 3.6, -38, Math.PI / 2, 'Vintage Suits', 'Gallery 8', { width: 3.6, size: .3, dark: false });
  const aged = (hex, r = .7) => M.coated(hex, r);
  const S = [
    ['v_canvas', figure({ suit: aged(0x3e3a30, .62), inflate: 1.1, gloves: M.leather(0x3a2a1c), gauntlet: true, boots: M.leather(0x2a2018), tallBoots: true, head: ['smokeHelmet'], gearOpts: { hoodMat: M.leather(0x4a3524) }, belt: M.leather(0x3a2a1c) })],
    ['v_atomic', figure({ suit: M.cotton(0xeeece4), inflate: 1.1, gloves: M.fabric(0xe2ddd0), boots: M.rubber(0xd9d3c2, .55), tallBoots: true, head: ['hood', 'fullface'], gearOpts: { hoodMat: M.cotton(0xeeece4) }, dosimeter: true })],
    ['v_alu', figure({ suit: M.aluminized(), inflate: 1.14, gloves: M.aluminized(), gauntlet: true, boots: M.aluminized(), tallBoots: true, head: ['aluHood'] })],
    ['v_decon', figure({ suit: aged(0x3f4434, .55), inflate: 1.12, coat: aged(0x2c2f28, .5), gloves: M.rubber(0x1f211d, .55), gauntlet: true, boots: M.rubber(0x1b1b19, .6), tallBoots: true, head: ['gasmask', 'hood'], gearOpts: { hose: true, maskMat: M.rubber(0x262624), hoodMat: aged(0x2c2f28, .5) } })],
    ['v_airfed', figure({ suit: M.coated(0xd8c868, .32), inflate: 1.16, gloves: M.rubber(0x7a6a32, .45), gauntlet: true, boots: M.coated(0xd8c868, .32), tallBoots: true, head: ['visorHood'], gearOpts: { hoodMat: M.coated(0xd8c868, .32) }, tape: M.paint(0xb8a24e, .6) })],
    ['v_encap', figure({ suit: aged(0x46503a, .5), encap: true, gloves: M.rubber(0x1d1f1b, .5), gauntlet: true, boots: M.rubber(0x1b1b19, .6), scba: true })],
  ];
  const n = S.length, span = (X1 - X0) - 1.8;
  S.forEach(([id, f], i) => figureCase(ctx, id, X0 + .9 + (i + .5) * span / n, zN, 0, [f], { number: i + 1 }));
  // sepia photo band along the south wall: quiet, no reading needed
  ctx.add(B(13.2, .04, .02, M.brass(), -16, .9, ctx.room.z1 - .01));
}
