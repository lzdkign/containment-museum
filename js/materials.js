import * as THREE from 'three';
import * as T from './textures.js';
import { tx } from './assets.js';

const lib = new Map();
function get(key, make) { if (!lib.has(key)) lib.set(key, make()); return lib.get(key); }
const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);

export const M = {
  // Floors
  terrazzo: () => get('terrazzo', () => phys({ map: tx('terrazzo', 'c', 1.4), normalMap: tx('terrazzo', 'n', 1.4), normalScale: new THREE.Vector2(.4, .4), roughness: 2.2, roughnessMap: tx('terrazzo', 'orm', 1.4), clearcoat: .3, clearcoatRoughness: .1, envMapIntensity: .9 })),
  polishedConcrete: (tone = 118) => get('pconc' + tone, () => phys({ map: T.tex(T.concrete(tone, 3)), normalMap: tx('concrete', 'n', 3), normalScale: new THREE.Vector2(.35, .35), roughness: 1.35, roughnessMap: tx('concrete', 'orm', 3), aoMap: null, clearcoat: .15, clearcoatRoughness: .4, envMapIntensity: .55 })),
  oakFloor: () => get('oakfloor', () => phys({ map: tx('woodfloor', 'c', [1, .5]), normalMap: tx('woodfloor', 'n', [1, .5]), roughnessMap: tx('woodfloor', 'orm', [1, .5]), roughness: 1.6, clearcoat: .35, clearcoatRoughness: .25, color: 0xe8ddd0 })),
  // Walls (colour multiplies subtle plaster texture)
  wall: (hex) => get('wall' + hex, () => std({ color: hex, map: T.tex(T.plaster(11), { repeat: [3, 3], srgb: false }), normalMap: tx('plaster', 'n', 2.5), normalScale: new THREE.Vector2(.45, .45), roughness: .92, envMapIntensity: .55 })),
  ceiling: (hex = 0x1a1a1a) => get('ceil' + hex, () => std({ color: hex, roughness: .95, envMapIntensity: .3 })),
  // Building materials
  concreteRaw: () => get('craw', () => std({ map: tx('concreteRaw', 'c', 1), normalMap: tx('concreteRaw', 'n', 1), roughnessMap: tx('concreteRaw', 'orm', 1), roughness: 1, aoMap: tx('concreteRaw', 'orm', 1), color: 0xd8d4cc })),
  oak: () => get('oak', () => std({ map: tx('oak', 'c', .7), normalMap: tx('oak', 'n', .7), normalScale: new THREE.Vector2(.5, .5), roughnessMap: tx('oak', 'orm', .7), roughness: .8, color: 0xf0e2cc })),
  walnut: () => get('walnut', () => std({ map: tx('oak', 'c', .7), normalMap: tx('oak', 'n', .7), normalScale: new THREE.Vector2(.5, .5), color: 0x7a5a42, roughness: .55 })),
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
  mannequin: () => get('manq', () => phys({ color: 0xe4ded3, roughness: .48, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .8 })),
  mannequinDark: () => get('manqd', () => phys({ color: 0x3c3a38, roughness: .35, clearcoat: .5 })),
  fabric: (hex, rough = .9) => get('fab' + hex + rough, () => std({ color: hex, map: tx('canvas', 'c', 1.6), normalMap: tx('canvas', 'n', 1.6), normalScale: new THREE.Vector2(.9, .9), roughnessMap: tx('canvas', 'orm', 1.6), roughness: Math.min(1, rough * 1.1), envMapIntensity: .5 })),
  coated: (hex, rough = .45) => get('coat' + hex + rough, () => phys({ color: hex, map: tx('fabric', 'c', 2), roughness: rough, normalMap: tx('rubber', 'n', 1.2), normalScale: new THREE.Vector2(.35, .35), clearcoat: .55, clearcoatRoughness: .3, clearcoatNormalMap: tx('fabric', 'n', 2), clearcoatNormalScale: new THREE.Vector2(.25, .25), envMapIntensity: .9 })),
  rubber: (hex = 0x1c1c1c, rough = .7) => get('rub' + hex + rough, () => phys({ color: hex, roughness: rough, roughnessMap: tx('rubber', 'orm', 1.5), normalMap: tx('rubber', 'n', 1.5), normalScale: new THREE.Vector2(.6, .6), clearcoat: .25, clearcoatRoughness: .45, envMapIntensity: .8 })),
  leather: (hex = 0x5a3b26) => get('lea' + hex, () => phys({ color: hex, map: tx('leather', 'c', 1.5), roughness: .75, roughnessMap: tx('leather', 'orm', 1.5), normalMap: tx('leather', 'n', 1.5), normalScale: new THREE.Vector2(.8, .8), clearcoat: .3, clearcoatRoughness: .4 })),
  tyvek: () => get('tyvek', () => phys({ color: 0xf1f1ec, map: tx('tyvek', 'c', 1.2), normalMap: tx('tyvek', 'n', 1.2), normalScale: new THREE.Vector2(.55, .55), roughness: .78, sheen: .5, sheenRoughness: .6, sheenColor: 0xffffff, envMapIntensity: .6 })),
  lead: () => get('leadm', () => std({ color: 0x6d7073, metalness: .75, roughness: .6, map: tx('concrete', 'c', 2), normalMap: tx('rubber', 'n', 1), normalScale: new THREE.Vector2(.5, .5) })),
  zip: () => get('zip', () => std({ color: 0x2a2a2a, metalness: .6, roughness: .35, map: T.tex(T.zipTeeth(), { repeat: [1, 1] }) })),
  cotton: (hex) => get('cot' + hex, () => std({ color: hex, map: tx('cotton', 'c', 1.6), normalMap: tx('cotton', 'n', 1.6), roughnessMap: tx('cotton', 'orm', 1.6), roughness: 1, envMapIntensity: .5 })),
  aluminized: () => get('alum', () => phys({ color: 0xcfcfca, metalness: .92, roughness: .3, normalMap: tx('fabric', 'n', 1.4), normalScale: new THREE.Vector2(.35, .35) })),
  goldVisor: () => get('goldv', () => phys({ color: 0xd8b04a, metalness: 1, roughness: .08, clearcoat: 1 })),
  reflective: () => get('refl', () => std({ color: 0xc9cbc8, metalness: .6, roughness: .32, envMapIntensity: 1.6 })),
  // Effects
  pool: () => get('pool', () => new THREE.MeshBasicMaterial({ map: T.tex(T.lightPool(), { aniso: false }), transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true })),
  cshadow: () => get('cshadow', () => new THREE.MeshBasicMaterial({ map: T.tex(T.contactShadow(), { aniso: false }), transparent: true, depthWrite: false, opacity: .9 })),
};
