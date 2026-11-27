// Floor plan (metres). x east, z south (entrance at z=0, galleries go north = -z).
// To remove a gallery: delete its entry here, its doors below, and its line in rooms/index.js.
export const LAYOUT = [
  { id: 'lobby',      x0: -9, x1: 9,  z0: -18, z1: 0,  h: 7.0, floor: 'terrazzo',  wall: 0xe3cfae, ceil: 0xefece6, hemi: [0xfff6e8, 0x8a7a64, 0.95], env: 0.8, accent: 0xffd9a0 },
  { id: 'chernobyl',  x0: -9, x1: 9,  z0: -42, z1: -18, h: 5.6, floor: 'concrete:118',  wall: 0x9a8262, ceil: 0x8c7f6e, hemi: [0xfff2e0, 0x8a7a64, 0.75], env: 0.65, accent: 0x7dffa8 },
  { id: 'meltdowns',  x0: 9,  x1: 29, z0: -42, z1: -18, h: 5.2, floor: 'concrete:124', wall: 0xa58c69, ceil: 0x8c7f6e, hemi: [0xfff2e0, 0x8a7a64, 0.75], env: 0.65, accent: 0xff7a50 },
  { id: 'situations', x0: 29, x1: 45, z0: -42, z1: -18, h: 4.6, floor: 'concrete:110',  wall: 0x987f5f, ceil: 0x82766a, hemi: [0xfff0dc, 0x8a7a64, 0.72], env: 0.62, accent: 0xffc93c },
  { id: 'levels',     x0: 29, x1: 45, z0: -18, z1: 0,  h: 5.0, floor: 'concrete:150', wall: 0xe0cba8, ceil: 0xe9e7e2, hemi: [0xffffff, 0x8a7a64, 0.9], env: 0.75, accent: 0x6fd3ff },
  { id: 'suits',      x0: 9,  x1: 29, z0: -18, z1: 0,  h: 5.2, floor: 'concrete:130', wall: 0xc4ab84, ceil: 0x8c7f6e, hemi: [0xfff3e2, 0x8a7a64, 0.8], env: 0.68, accent: 0xffb35c },
  { id: 'shop',       x0: -23, x1: -9, z0: -18, z1: 0, h: 4.2, floor: 'oak',      wall: 0xead8b8, ceil: 0xf1efea, hemi: [0xfffaf0, 0x8a7a64, 0.95], env: 0.8, accent: 0xffe0b0 },
  { id: 'alerts',     x0: -23, x1: -9, z0: -26, z1: -18, h: 4.4, floor: 'concrete:120', wall: 0xdcc5a0, ceil: 0x8c7f6e, hemi: [0xf4f1ea, 0x8a7a64, 0.85], env: 0.7, accent: 0xff5a48 },
  { id: 'masks',      x0: -23, x1: -9, z0: -34, z1: -26, h: 4.4, floor: 'concrete:112',  wall: 0x9c8464, ceil: 0x82766a, hemi: [0xfff2e0, 0x8a7a64, 0.75], env: 0.65, accent: 0x52e0cf },
  { id: 'vintage',    x0: -23, x1: -9, z0: -42, z1: -34, h: 4.4, floor: 'concrete:124', wall: 0xbfa27a, ceil: 0x8c7f6e, hemi: [0xfff1de, 0x8a7a64, 0.78], env: 0.66, accent: 0xffc888 },
  { id: 'lab',        x0: 47, x1: 63, z0: -20, z1: 0, h: 4.2, floor: 'concrete:178', wall: 0xd8cdb9, ceil: 0xd9d5cc, hemi: [0xfff6ea, 0x8a8274, .66], env: .58, accent: 0x6fd3ff, upstairs: true },
];
export const DOOR_H = 3.4;
export const DOORS = [
  { a: 'lobby', b: 'chernobyl', axis: 'z', at: -18, from: -2.5, to: 2.5 },
  { a: 'chernobyl', b: 'meltdowns', axis: 'x', at: 9, from: -32.5, to: -27.5 },
  { a: 'meltdowns', b: 'situations', axis: 'x', at: 29, from: -32, to: -28 },
  { a: 'situations', b: 'levels', axis: 'z', at: -18, from: 35, to: 39 },
  { a: 'levels', b: 'suits', axis: 'x', at: 29, from: -11, to: -7 },
  { a: 'suits', b: 'lobby', axis: 'x', at: 9, from: -5.5, to: -1.5 },
  { a: 'lobby', b: 'shop', axis: 'x', at: -9, from: -5.5, to: -1.5 },
  { a: 'shop', b: 'alerts', axis: 'z', at: -18, from: -12.4, to: -9.8 },
  { a: 'alerts', b: 'masks', axis: 'z', at: -26, from: -17.6, to: -14.4 },
  { a: 'masks', b: 'vintage', axis: 'z', at: -34, from: -17.6, to: -14.4 },
];
export const TOUR_ORDER = ['lobby', 'chernobyl', 'meltdowns', 'situations', 'levels', 'suits', 'shop', 'alerts', 'masks', 'vintage'];
export function roomAt(x, z, rooms = LAYOUT) { return rooms.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1); }
