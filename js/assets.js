// Asset loader: sculpted figure parts (meshopt GLB), CC0 props (Poly Haven), CC0 PBR textures (ambientCG), HDRI (Poly Haven).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/meshopt_decoder.module.js';
import { RGBELoader } from 'three/addons/RGBELoader.js';

export const FIG_PARTS = ['mannequin', 'fitted', 'coverall', 'bulky', 'encap', 'head', 'bust', 'hand', 'glove', 'gauntlet', 'shoe', 'boot', 'stocking', 'hood', 'cape', 'vest', 'vestband'];
export const PROPS = ['old_gas_mask', 'potted_plant_02', 'potted_plant_04', 'television_02', 'russian_food_cans_01', 'vintage_suitcase', 'alarm_clock_01', 'medical_box', 'plastic_jerrycan', 'bleach_bottle', 'metal_jerrycan_green', 'WetFloorSign_01', 'vintage_radio_transceiver', 'industrial_pastic_container'];
export const TEXSETS = ['fabric', 'canvas', 'tyvek', 'cotton', 'rubber', 'leather', 'concrete', 'concreteRaw', 'plaster', 'terrazzo', 'oak', 'woodfloor'];

const base = (window.__ASSET_BASE || './assets/');
const U = (p) => (window.__ASSETS && window.__ASSETS[p]) || base + p; // single-file build inlines assets as data URIs
const geos = {}, models = {}, texImg = {}, texCache = new Map();
let maxAniso = 4;
export const A = { env: null, ready: false };

// Float, de-quantised, world-baked geometry from a loaded glTF scene
function bakeGeometry(root) {
  root.updateMatrixWorld(true); let out = null;
  root.traverse(m => {
    if (!m.isMesh || out) return;
    const g = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(m.geometry.attributes)) {
      const n = a.count, s = a.itemSize, arr = new Float32Array(n * s);
      for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) arr[i * s + j] = a.getComponent(i, j);
      g.setAttribute(k, new THREE.BufferAttribute(arr, s));
    }
    g.setIndex(m.geometry.index ? new THREE.BufferAttribute(Uint32Array.from(m.geometry.index.array), 1) : null);
    g.applyMatrix4(m.matrixWorld); out = g;
  });
  return out;
}
function floatify(root) {
  root.traverse(m => {
    if (!m.isMesh) return;
    for (const [k, a] of Object.entries(m.geometry.attributes)) {
      if (a.array instanceof Float32Array && !a.normalized && !a.isInterleavedBufferAttribute) continue;
      const n = a.count, s = a.itemSize, arr = new Float32Array(n * s);
      for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) arr[i * s + j] = a.getComponent(i, j);
      m.geometry.setAttribute(k, new THREE.BufferAttribute(arr, s));
    }
    m.castShadow = true; m.receiveShadow = true;
    const ms = Array.isArray(m.material) ? m.material : [m.material];
    for (const mt of ms) { mt.envMapIntensity = 1; for (const t of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (mt[t]) mt[t].anisotropy = maxAniso; }
  });
}

export async function loadAssets(renderer, onProgress = () => { }) {
  maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const tl = new THREE.TextureLoader();
  const jobs = [];
  let done = 0, total = 0;
  const track = p => { total++; return p.then(v => { done++; onProgress(done / total); return v; }); };
  for (const f of FIG_PARTS) jobs.push(track(gl.loadAsync(U('fig/' + f + '.glb'))).then(g => { geos[f] = bakeGeometry(g.scene); }));
  for (const p of PROPS) jobs.push(track(gl.loadAsync(U('props/' + p + '.glb'))).then(g => { floatify(g.scene); models[p] = g.scene; }).catch(e => console.warn('prop failed', p, e)));
  for (const s of TEXSETS) for (const k of ['c', 'n', 'orm']) jobs.push(track(tl.loadAsync(U('tex/' + s + '_' + k + '.jpg'))).then(t => { texImg[s + '_' + k] = t; }));
  jobs.push(track(new RGBELoader().setDataType(THREE.FloatType).loadAsync(U('env/studio.hdr'))).then(t => {
    // neutralise the studio's warm cast so it only lends soft, believable reflections
    const d = t.image.data; for (let i = 0; i < d.length; i += 4) { const L = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; d[i] = L + (d[i] - L) * .12; d[i + 1] = L + (d[i + 1] - L) * .12; d[i + 2] = L + (d[i + 2] - L) * .12; }
    t.needsUpdate = true;
    const pm = new THREE.PMREMGenerator(renderer); t.mapping = THREE.EquirectangularReflectionMapping;
    A.env = pm.fromEquirectangular(t).texture; t.dispose(); pm.dispose();
  }).catch(e => console.warn('hdr failed', e)));
  await Promise.all(jobs); A.ready = true;
}

// Geometry of a sculpted part, optionally mirrored left/right (winding fixed)
export function geo(name, mirror = false) {
  const key = name + (mirror ? ':m' : '');
  if (geos[key]) return geos[key];
  const g = geos[name].clone(); g.scale(-1, 1, 1);
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  return (geos[key] = g);
}
export const hasGeo = n => !!geos[n];
// Clone of a prop scene (materials shared so batching merges them)
export function model(name, { scale = 1 } = {}) {
  const src = models[name]; if (!src) return new THREE.Group();
  const c = src.clone(true); c.scale.multiplyScalar(scale); return c;
}
// PBR texture by set and channel, with its own repeat (GPU image shared)
export function tx(set, ch, repeat = 1, srgb = ch === 'c') {
  const r = Array.isArray(repeat) ? repeat : [repeat, repeat], key = set + ch + r.join('x');
  if (texCache.has(key)) return texCache.get(key);
  const srcT = texImg[set + '_' + ch]; if (!srcT) return null;
  const t = srcT.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r[0], r[1]);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; t.needsUpdate = true;
  texCache.set(key, t); return t;
}
