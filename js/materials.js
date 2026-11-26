import * as THREE from 'three';
import * as T from './textures.js';

const lib = new Map();
function get(key, make) { if (!lib.has(key)) lib.set(key, make()); return lib.get(key); }
const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);

export const M = {
  // Floors
  terrazzo: () => get('terrazzo', () => phys({ map: T.tex(T.terrazzo(), { repeat: [1, 1] }), roughness: .32, roughnessMap: T.tex(T.roughVariation(2, 120, .4), { srgb: false }), clearcoat: .55, clearcoatRoughness: .12, envMapIntensity: .9 })),
  polishedConcrete: (tone = 118) => get('pconc' + tone, () => phys({ map: T.tex(T.concrete(tone, 3)), roughness: .42, roughnessMap: T.tex(T.roughVariation(3, 130, .6), { srgb: false }), clearcoat: .35, clearcoatRoughness: .25, envMapIntensity: .8 })),
  oakFloor: () => get('oakfloor', () => phys({ map: T.tex(T.oak(21)), roughness: .45, clearcoat: .3, clearcoatRoughness: .3, color: 0xd8cbb8 })),
  // Walls (colour multiplies subtle plaster texture)
  wall: (hex) => get('wall' + hex, () => std({ color: hex, map: T.tex(T.plaster(11), { repeat: [3, 3], srgb: false }), roughness: .92, envMapIntensity: .55 })),
  ceiling: (hex = 0x1a1a1a) => get('ceil' + hex, () => std({ color: hex, roughness: .95, envMapIntensity: .3 })),
  // Building materials
  concreteRaw: () => get('craw', () => std({ map: T.tex(T.concrete(140, 9)), roughness: .9, bumpMap: T.tex(T.concrete(140, 9), { srgb: false }), bumpScale: 1.5 })),
  oak: () => get('oak', () => std({ map: T.tex(T.oak(23)), roughness: .55 })),
  walnut: () => get('walnut', () => std({ map: T.tex(T.oak(25)), color: 0x6a4a35, roughness: .5 })),
  paint: (hex, rough = .6, metal = 0) => get('paint' + hex + rough + metal, () => std({ color: hex, roughness: rough, metalness: metal })),
  steel: () => get('steel', () => std({ color: 0xb9bcbe, metalness: 1, roughness: .32, map: T.tex(T.brushed(), { srgb: false }) })),
  darkMetal: () => get('dmetal', () => std({ color: 0x2b2c2e, metalness: .85, roughness: .38 })),
  bronze: () => get('bronze', () => std({ color: 0x9a7a4e, metalness: 1, roughness: .35 })),
  brass: () => get('brass', () => std({ color: 0xc6a466, metalness: 1, roughness: .28 })),
  blackSatin: () => get('bsat', () => std({ color: 0x151515, roughness: .45, metalness: .1 })),
  plinthWhite: () => get('pwhite', () => std({ color: 0xeeebe4, roughness: .55 })),
  plinthGrey: () => get('pgrey', () => std({ color: 0x4a4a4b, roughness: .6 })),
  plinthCharcoal: () => get('pchar', () => std({ color: 0x232324, roughness: .55 })),
  glass: () => get('glass', () => phys({ color: 0xffffff, metalness: 0, roughness: .03, transparent: true, opacity: .06, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide, specularIntensity: 1 })),
  leadGlass: () => get('lglass', () => phys({ color: 0xc8b46a, metalness: 0, roughness: .05, transparent: true, opacity: .42, envMapIntensity: 1.4, depthWrite: false })),
  visor: () => get('visor', () => phys({ color: 0x9aa7a8, metalness: .2, roughness: .04, transparent: true, opacity: .45, envMapIntensity: 2.2, clearcoat: 1, depthWrite: false })),
  lens: () => get('lens', () => phys({ color: 0x3b4442, metalness: .3, roughness: .05, clearcoat: 1, envMapIntensity: 2 })),
  emissive: (hex, i = 1) => get('em' + hex + i, () => std({ color: 0x000000, emissive: hex, emissiveIntensity: i, roughness: .4 })),
  // Figures
  mannequin: () => get('manq', () => phys({ color: 0xe7e2d9, roughness: .38, clearcoat: .4, clearcoatRoughness: .3 })),
  mannequinDark: () => get('manqd', () => phys({ color: 0x3c3a38, roughness: .35, clearcoat: .5 })),
  fabric: (hex, rough = .9) => get('fab' + hex + rough, () => std({ color: hex, roughness: rough, bumpMap: T.tex(T.weave(31), { repeat: [6, 6], srgb: false }), bumpScale: .6, envMapIntensity: .6 })),
  coated: (hex, rough = .45) => get('coat' + hex + rough, () => phys({ color: hex, roughness: rough, clearcoat: .45, clearcoatRoughness: .35, bumpMap: T.tex(T.rubberNoise(), { repeat: [4, 4], srgb: false }), bumpScale: .3 })),
  rubber: (hex = 0x1c1c1c, rough = .7) => get('rub' + hex + rough, () => std({ color: hex, roughness: rough, bumpMap: T.tex(T.rubberNoise(41), { repeat: [3, 3], srgb: false }), bumpScale: .4 })),
  leather: (hex = 0x5a3b26) => get('lea' + hex, () => std({ color: hex, roughness: .62, bumpMap: T.tex(T.rubberNoise(43), { repeat: [2, 2], srgb: false }), bumpScale: .8 })),
  tyvek: () => get('tyvek', () => std({ color: 0xf3f3f0, roughness: .82, bumpMap: T.tex(T.weave(33, 128), { repeat: [3, 3], srgb: false }), bumpScale: .5 })),
  lead: () => get('leadm', () => std({ color: 0x6d7073, metalness: .7, roughness: .55, bumpMap: T.tex(T.rubberNoise(45), { repeat: [2, 2], srgb: false }), bumpScale: .5 })),
  // Effects
  pool: () => get('pool', () => new THREE.MeshBasicMaterial({ map: T.tex(T.lightPool(), { aniso: false }), transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true })),
  cshadow: () => get('cshadow', () => new THREE.MeshBasicMaterial({ map: T.tex(T.contactShadow(), { aniso: false }), transparent: true, depthWrite: false, opacity: .9 })),
};
