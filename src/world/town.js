// Kota Kecilku: rumah keluarga (kamar, kamar mandi, dapur, ruang tamu), jalan, toko baju,
// sekolah/kantor, taman, dan rumah kakek-nenek. Satu area kecil tanpa loading (PDF: "kota
// dipecah jadi area kecil", "pencahayaan dipanggang") — di sini bayangan matahari real-time
// difokuskan di sekitar karakter supaya tetap ringan.
import * as THREE from 'three';
import { TEX, pbr, signTexture } from '../engine/textures.js';
import { PROPS, mats, box, cyl } from './props.js';
import { NavGrid } from '../sim/nav.js';
import { mergeStatic } from '../engine/merge.js';

export const HOUSE = { x0: -7, x1: 7, z0: -6, z1: 6, h: 2.8 };
export const BOUNDS = { minX: -46, maxX: 42, minZ: -16, maxZ: 36 };

export function buildTown(scene) {
  const M = mats();
  const root = new THREE.Group();
  root.name = 'town';
  scene.add(root);
  const nav = new NavGrid({ ...BOUNDS, cell: 0.5 });
  const interactables = [];
  const walls = [];
  const nightLights = [];
  const emissives = [];
  const audioSpots = [];
  const roofs = [];
  const tvScreens = [];

  const addInteract = (obj, def) => {
    const it = { ...def, object: obj };
    obj.traverse((o) => { o.userData.interact = it; });
    interactables.push(it);
    return it;
  };

  const place = (obj, x, z, rotY = 0, { block = null, parent = root } = {}) => {
    obj.position.set(x, obj.position.y, z);
    obj.rotation.y = rotY;
    parent.add(obj);
    if (block) {
      const [w, d] = block;
      const c = Math.abs(Math.cos(rotY)), s = Math.abs(Math.sin(rotY));
      const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
      nav.rect(x - hw, z - hd, x + hw, z + hd, 1, 0.15);
    }
    return obj;
  };

  // spot depan objek (lokal +Z) pada jarak dist
  const front = (x, z, rotY, dist) => [x + Math.sin(rotY) * dist, z + Math.cos(rotY) * dist];

  // ---------- Tanah ----------
  const grassMat = pbr(TEX.grass(), { repeat: 40, roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 200), grassMat);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground';
  ground.position.set(-2, 0, 10);
  root.add(ground);

  const asphalt = pbr(TEX.asphalt(), { repeat: 1, roughness: 1 });
  asphalt.map.repeat.set(30, 2); asphalt.normalMap.repeat.set(30, 2); asphalt.roughnessMap.repeat.set(30, 2);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), asphalt);
  road.rotation.x = -Math.PI / 2; road.position.set(-2, 0.01, 15); road.receiveShadow = true; road.name = 'ground';
  root.add(road);
  const paint = new THREE.MeshStandardMaterial({ color: 0xf2f2ec, roughness: 0.6 });
  for (let x = -60; x < 58; x += 4) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.12), paint);
    dash.rotation.x = -Math.PI / 2; dash.position.set(x, 0.015, 15); root.add(dash);
  }
  for (let i = 0; i < 5; i++) { // zebra cross
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 5.6), paint);
    s.rotation.x = -Math.PI / 2; s.position.set(-1.6 + i * 0.8, 0.016, 15); root.add(s);
  }
  const paverMat = pbr(TEX.pavers(), { repeat: 1, roughness: 1 });
  for (const z of [11, 19]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(120, 0.08, 2), paverMat.clone());
    side.material.map = paverMat.map.clone(); side.material.map.repeat.set(60, 1);
    side.material.normalMap = paverMat.normalMap.clone(); side.material.normalMap.repeat.set(60, 1);
    side.position.set(-2, 0.0, z); side.receiveShadow = true; side.name = 'ground';
    root.add(side);
  }
  nav.setCost(-60, 12, 60, 18, 5); // jalan raya mahal, lewat zebra cross
  nav.setCost(-2, 12, 2, 18, 1);

  // jalan setapak
  const pathMat = pbr(TEX.pavers(), { repeat: 3 });
  const path = (x, z, w, d) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), pathMat);
    p.position.set(x, 0.0, z); p.receiveShadow = true; p.name = 'ground'; root.add(p);
  };
  path(0, 8, 1.6, 4.2);
  path(-24, 0, 18, 1.6);
  path(19, 7, 1.6, 6);

  // ---------- Rumah keluarga ----------
  const house = new THREE.Group(); house.name = 'house'; root.add(house);
  const floorMats = {
    wood: pbr(TEX.wood('#9b6b43'), { repeat: 3 }),
    tile: pbr(TEX.tiles('#e9e4da', '#b8b1a5', 4), { repeat: 3 }),
    kitchen: pbr(TEX.tiles('#d9d2c4', '#8b857a', 3), { repeat: 3 }),
  };
  const floor = (x0, z0, x1, z1, mat) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), mat);
    f.position.set((x0 + x1) / 2, -0.03, (z0 + z1) / 2); f.receiveShadow = true; f.name = 'ground';
    house.add(f);
  };
  floor(-7, -6, -1, 0, floorMats.wood);
  floor(-1, -6, 3, -2, floorMats.tile);
  floor(3, -6, 7, 0, floorMats.kitchen);
  floor(-1, -2, 3, 0, floorMats.wood);
  floor(-7, 0, 7, 6, floorMats.wood);
  // teras
  const porch = new THREE.Mesh(new THREE.BoxGeometry(4, 0.12, 1.6), pbr(TEX.tiles('#b9a58a', '#7d6b55', 2), { repeat: 2 }));
  porch.position.set(0, -0.03, 6.8); porch.receiveShadow = true; porch.name = 'ground'; house.add(porch);

  const extMat = pbr(TEX.plaster('#efe6d6'), { repeat: 2 });
  const intMats = [pbr(TEX.plaster('#f4efe6'), { repeat: 2 }), pbr(TEX.plaster('#dfe9ef'), { repeat: 2 })];
  const baseMat = pbr(TEX.brick('#8d5a44'), { repeat: 2 });

  function wall(x0, z0, x1, z1, { exterior = false, out = null, windows = [], door = null, mat = intMats[0] } = {}) {
    const H = HOUSE.h, T = 0.16;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const g = new THREE.Group();
    const along = x1 !== x0 ? 'x' : 'z';
    const angle = along === 'x' ? 0 : -Math.PI / 2; // sumbu x lokal → +x / +z dunia
    g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    g.rotation.y = angle;
    // material per sisi: index 4 = +Z lokal, 5 = -Z lokal
    const outSign = out ? (along === 'x' ? Math.sign(out[1]) : -Math.sign(out[0])) : 0;
    const sideMats = (m) => {
      const arr = [m, m, m, m, m, m];
      if (exterior) { if (outSign > 0) arr[4] = extMat; else arr[5] = extMat; }
      return arr;
    };
    const piece = (a, b, y0, y1, m = mat) => {
      if (b - a < 0.01 || y1 - y0 < 0.01) return;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b - a, y1 - y0, T), sideMats(m));
      mesh.position.set((a + b) / 2 - len / 2, (y0 + y1) / 2, 0);
      mesh.castShadow = true; mesh.receiveShadow = true;
      g.add(mesh);
    };
    const holes = [...windows.map(([a, b]) => ({ a, b, win: true })), ...(door ? [{ a: door[0], b: door[1], door: true }] : [])].sort((p, q) => p.a - q.a);
    let cur = 0;
    for (const hl of holes) {
      piece(cur, hl.a, 0, H);
      if (hl.win) {
        piece(hl.a, hl.b, 0, 0.9);
        piece(hl.a, hl.b, 2.1, H);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(hl.b - hl.a, 1.2, 0.03), M.glass);
        glass.position.set((hl.a + hl.b) / 2 - len / 2, 1.5, 0); g.add(glass);
        const frame = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.4 });
        for (const y of [0.9, 2.1]) { const f = box(hl.b - hl.a + 0.08, 0.06, T + 0.04, frame, (hl.a + hl.b) / 2 - len / 2, y, 0); g.add(f); }
      } else {
        piece(hl.a, hl.b, 2.2, H);
      }
      cur = hl.b;
    }
    piece(cur, len, 0, H);
    if (exterior) { // plin bata di luar
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(len, 0.45, 0.04), baseMat);
      plinth.position.set(0, 0.22, outSign * (T / 2 + 0.02)); plinth.receiveShadow = true;
      g.add(plinth);
    }
    house.add(g);
    // navigasi: blok sepanjang dinding kecuali pintu
    let c0 = 0;
    const blockSeg = (a, b) => {
      if (b - a <= 0) return;
      if (along === 'x') nav.rect(Math.min(x0, x1) + a, z0 - T / 2, Math.min(x0, x1) + b, z0 + T / 2, 1, 0.22);
      else nav.rect(x0 - T / 2, Math.min(z0, z1) + a, x0 + T / 2, Math.min(z0, z1) + b, 1, 0.22);
    };
    if (door) { blockSeg(c0, door[0]); c0 = door[1]; }
    blockSeg(c0, len);
    const w = { group: g, exterior, out: out ? new THREE.Vector3(out[0], 0, out[1]) : null, center: new THREE.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2) };
    walls.push(w);
    return w;
  }

  // dinding luar
  wall(-7, -6, 7, -6, { exterior: true, out: [0, -1], windows: [[2, 3.6], [9.6, 11.4]], mat: intMats[0] });
  wall(-7, 6, 7, 6, { exterior: true, out: [0, 1], windows: [[1.4, 3.6], [10.4, 12.6]], door: [6.35, 7.65] });
  wall(-7, -6, -7, 6, { exterior: true, out: [-1, 0], windows: [[2, 3.8], [8, 10]] });
  wall(7, -6, 7, 6, { exterior: true, out: [1, 0], windows: [[2.5, 4.2], [8, 10]] });
  // dinding dalam
  wall(-7, 0, -1, 0, { door: [3.9, 5.0] });
  wall(-1, -6, -1, 0, { mat: intMats[1] });
  wall(-1, -2, 3, -2, { door: [1.4, 2.5], mat: intMats[1] });
  wall(3, -6, 3, 0, { door: [4.3, 5.5], mat: intMats[1] });

  // pintu depan (daun pintu terbuka)
  const doorLeaf = box(1.2, 2.15, 0.06, M.woodDark, 0, 1.08, 0);
  doorLeaf.position.set(-0.62, 1.08, 6.55); doorLeaf.rotation.y = -1.3;
  house.add(doorLeaf);

  // atap pelana
  const roofMat = pbr(TEX.roof('#7b3b2a'), { repeat: 3 });
  const roof = new THREE.Group();
  const rw = HOUSE.x1 - HOUSE.x0 + 1.2, rd = (HOUSE.z1 - HOUSE.z0) / 2 + 0.8;
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.12, Math.hypot(rd, 2.2)), roofMat);
    slope.position.set(0, HOUSE.h + 1.1, s * rd / 2);
    slope.rotation.x = s * Math.atan2(2.2, rd);
    slope.castShadow = true; slope.receiveShadow = true;
    roof.add(slope);
  }
  const gableShape = new THREE.Shape([new THREE.Vector2(-HOUSE.z1, 0), new THREE.Vector2(HOUSE.z1, 0), new THREE.Vector2(0, 2.2)].map((v) => v));
  for (const sx of [HOUSE.x0, HOUSE.x1]) {
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), extMat);
    gable.position.set(sx, HOUSE.h, 0); gable.rotation.y = Math.PI / 2;
    gable.material.side = THREE.DoubleSide; gable.castShadow = true;
    roof.add(gable);
  }
  house.add(roof);
  roofs.push(roof);

  // ---------- Perabot rumah (interaktif) ----------
  const f = (name, obj, x, z, rot, block, def) => {
    place(obj, x, z, rot, { block, parent: house });
    const spotDist = def.spotDist ?? (block ? block[1] / 2 + 0.45 : 0.8);
    const spot = def.spot ?? front(x, z, rot, spotDist);
    return addInteract(obj, { name, x, z, rot, spot, face: def.face ?? rot + Math.PI, ...def });
  };

  // Kamar tidur
  f('Tempat tidur', PROPS.bed({ w: 1.6 }), -5.4, -3.9, 0, [1.7, 2.2], { icon: '🛏️', actions: ['tidur', 'tidur_siang'], spot: [-4.1, -3.4], face: -Math.PI / 2, kind: 'bed', lie: { x: -5.4, z: -3.05, y: 0.62 } });
  f('Kasur anak', PROPS.bed({ w: 1.0, l: 1.7, blanket: M.fabricRed }), -2.2, -4.3, 0, [1.1, 1.8], { icon: '🧸', actions: ['tidur', 'tidur_siang'], spot: [-3.25, -3.9], face: Math.PI / 2, kind: 'bed', lie: { x: -2.2, z: -3.55, y: 0.62 } });
  f('Lemari baju', PROPS.wardrobe(), -6.55, -1.2, Math.PI / 2, [1.6, 0.6], { icon: '👗', actions: ['ganti_baju'], kind: 'wardrobe' });
  place(PROPS.plant(), -6.4, -5.4, 0, { block: [0.4, 0.4], parent: house });
  place(PROPS.rug(1.0, '#7b9acc'), -3.8, -1.6, 0, { parent: house });

  // Kamar mandi
  f('Pancuran', PROPS.shower(), 2.35, -5.35, 0, [1.1, 1.1], { icon: '🚿', actions: ['mandi'], spot: [2.2, -5.2], face: 0, kind: 'shower', inside: true });
  f('Wastafel & cermin', PROPS.mirror(), 0.2, -5.7, 0, [0.8, 0.55], { icon: '🪞', actions: ['cuci_tangan', 'cermin'], kind: 'sink' });

  // Dapur
  f('Kulkas', PROPS.fridge(), 6.5, -5.5, -Math.PI / 2 + Math.PI / 2, [0.75, 0.7], { icon: '🧊', actions: ['camilan'], kind: 'fridge' });
  f('Kompor', PROPS.stove(), 5.4, -5.55, 0, [0.8, 0.65], { icon: '🍳', actions: ['masak'], kind: 'stove' });
  place(PROPS.counter(1.6), 3.95, -5.55, 0, { block: [1.6, 0.62], parent: house });
  const table = f('Meja makan', PROPS.table(), 5.0, -2.2, 0, [1.6, 0.9], { icon: '🥣', actions: ['makan'], spot: [5.0, -1.25], face: Math.PI, kind: 'table', sit: { x: 5.0, z: -1.5, rot: Math.PI } });
  for (const [x, z, r] of [[4.4, -1.5, Math.PI], [5.6, -1.5, Math.PI], [4.4, -2.9, 0], [5.6, -2.9, 0]]) place(PROPS.chair(), x, z, r, { parent: house });
  void table;

  // Ruang tamu
  const tv = PROPS.tv();
  f('TV', tv, -4.0, 0.45, 0, [1.8, 0.45], { icon: '📺', actions: ['nonton'], spot: [-4.0, 3.4], face: Math.PI, kind: 'tv', sit: { x: -4.0, z: 3.55, rot: Math.PI } });
  tvScreens.push(tv.userData.screen);
  f('Sofa', PROPS.sofa(), -4.0, 3.9, Math.PI, [2.2, 0.95], { icon: '🛋️', actions: ['duduk', 'nonton'], spot: [-4.0, 2.9], face: Math.PI, kind: 'sofa', sit: { x: -4.0, z: 3.75, rot: Math.PI } });
  place(PROPS.rug(1.5, '#c98b5a'), -4.0, 2.0, 0, { parent: house });
  f('Rak buku', PROPS.bookshelf(), 6.7, 2.4, -Math.PI / 2, [1.4, 0.35], { icon: '📚', actions: ['baca', 'dongeng'], kind: 'bookshelf' });
  f('Kotak mainan', PROPS.toybox(), 2.0, 5.3, Math.PI, [0.9, 0.5], { icon: '🧸', actions: ['main_mainan'], kind: 'toybox' });
  place(PROPS.plant(), 6.4, 5.4, 0, { block: [0.4, 0.4], parent: house });
  const lamp = PROPS.lamp(); place(lamp, -6.3, 5.3, 0, { block: [0.4, 0.4], parent: house });
  emissives.push({ material: lamp.userData.glow, strength: 2.0 });

  // lampu dalam rumah (nyala malam)
  for (const [x, z, c] of [[-4, -3, 0xffd6a5], [-3, 3, 0xffe2b8], [5, -3, 0xfff1d6]]) {
    const l = new THREE.PointLight(c, 6, 9, 1.6);
    l.position.set(x, 2.5, z);
    house.add(l);
    nightLights.push(l);
  }

  // halaman: pagar, bunga, pohon
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.6 });
  const fence = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / 0.35);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      root.add(box(0.07, 0.8, 0.07, fenceMat, x0 + (x1 - x0) * t, 0.4, z0 + (z1 - z0) * t));
    }
    const rail = box(len, 0.06, 0.04, fenceMat, (x0 + x1) / 2, 0.6, (z0 + z1) / 2);
    rail.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    root.add(rail);
    nav.rect(x0, z0, x1, z1, 1, 0.2);
  };
  fence(-10, 9.6, -1.2, 9.6);
  fence(1.2, 9.6, 10, 9.6);
  fence(10, -9, 10, 9.6);
  fence(-10, -9, 10, -9);
  for (const [x, z] of [[-4, 7.5], [4, 7.5], [-8.6, 2], [8.6, -2]]) place(PROPS.flowers(), x, z, x > 0 ? 0 : Math.PI / 2, { parent: root });
  for (const [x, z, s] of [[-8.5, -7.5, 1], [8.5, 8, 0.9], [8.5, -7.6, 1.1]]) place(PROPS.tree(s, Math.abs(x * z) | 0), x, z, 0, { block: [0.6, 0.6] });
  for (const [x, z] of [[-7.8, 8.2], [-2.2, 8.4], [2.4, 8.4]]) place(PROPS.bush(), x, z, 0, { block: [0.9, 0.9] });

  // ---------- Bangunan kota ----------
  const building = (x0, z0, x1, z1, h, { name, icon, sign, color = '#e8d9c4', brick = false, doorX, kind, actions, roofColor = '#4a4f57' }) => {
    const w = x1 - x0, d = z1 - z0;
    const mat = brick ? pbr(TEX.brick(color), { repeat: 3 }) : pbr(TEX.plaster(color), { repeat: 3 });
    const g = new THREE.Group();
    const body = box(w, h, d, mat, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    g.add(body);
    const cap = box(w + 0.4, 0.3, d + 0.4, new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 }), (x0 + x1) / 2, h + 0.15, (z0 + z1) / 2);
    g.add(cap);
    // jendela toko (di sisi z0, menghadap jalan)
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x8fb3c9, roughness: 0.05, metalness: 0.3, clearcoat: 1, emissive: 0xffcc88, emissiveIntensity: 0 });
    for (let x = x0 + 1.2; x < x1 - 1.2; x += 2.6) {
      if (Math.abs(x - doorX) < 1.6) continue;
      const win = box(1.8, 1.6, 0.05, glassMat, x + 0.4, 1.9, z0 - 0.02, { cast: false });
      g.add(win);
      if (h > 6) g.add(box(1.8, 1.4, 0.05, glassMat, x + 0.4, 4.8, z0 - 0.02, { cast: false }));
    }
    emissives.push({ material: glassMat, strength: 1.2 });
    const doorMesh = box(1.6, 2.4, 0.08, new THREE.MeshPhysicalMaterial({ color: 0x324a5f, roughness: 0.1, metalness: 0.4, clearcoat: 1 }), doorX, 1.2, z0 - 0.05);
    g.add(doorMesh);
    const awning = box(3.2, 0.08, 1.2, new THREE.MeshStandardMaterial({ color: sign.bg, roughness: 0.7 }), doorX, 2.85, z0 - 0.6);
    awning.rotation.x = -0.18; g.add(awning);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ map: signTexture(name, { bg: sign.bg, icon }), roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.0 }));
    board.position.set(doorX, 3.7, z0 - 0.06); board.rotation.y = Math.PI;
    g.add(board);
    emissives.push({ material: board.material, strength: 0.6, map: true });
    root.add(g);
    nav.rect(x0, z0, x1, z1, 1, 0.25);
    return addInteract(g, { name, icon, x: doorX, z: z0, rot: Math.PI, spot: [doorX, z0 - 0.8], face: 0, kind, actions, rabbitHole: true });
  };

  building(-17, 21, -5, 30, 4.5, { name: 'Toko Baju & Perabot', icon: '🛍️', sign: { bg: '#b23a48' }, color: '#f1e3cf', doorX: -11, kind: 'shop', actions: ['belanja'] });
  building(5, 21, 19, 32, 7.5, { name: 'Sekolah & Kantor', icon: '🏫', sign: { bg: '#2b4162' }, color: '#a8553f', brick: true, doorX: 12, kind: 'work', actions: ['kerja'] });
  building(22, 21, 32, 29, 4.0, { name: 'Bank & Kafe', icon: '🏦', sign: { bg: '#3d5a40' }, color: '#dfe6e9', doorX: 27, kind: 'bank', actions: ['bank'] });
  // rumah kakek-nenek
  const gran = building(13, -6, 24, 4, 3.6, { name: 'Rumah Kakek & Nenek', icon: '👵', sign: { bg: '#8a5a35' }, color: '#f3dfc1', doorX: 18.5, kind: 'grandparents', actions: ['kunjungi'] });
  // pintu menghadap halaman (z1): pindahkan spot ke depan
  gran.spot = [18.5, 4.8]; gran.face = Math.PI;
  gran.object.rotation.y = Math.PI; gran.object.position.set(37, 0, -2);
  // dekor sekitar
  for (const [x, z, s] of [[12, -9, 1.1], [26, -8, 1.2], [26, 7, 1], [-20, 26, 1], [36, 24, 1.1], [3, 25, 0.9], [-30, 24, 1.2]]) place(PROPS.tree(s, (x * 3 + z) & 7), x, z, 0, { block: [0.7, 0.7] });

  // ---------- Taman ----------
  const parkGrass = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), pbr(TEX.water(), { repeat: 2, roughness: 0.05, color: 0x6aa6b8, metalness: 0.1 }));
  parkGrass.rotation.x = -Math.PI / 2; parkGrass.position.set(-30, 0.03, -3); parkGrass.receiveShadow = true;
  root.add(parkGrass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.18, 8, 48), new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: 0.8 }));
  rim.rotation.x = Math.PI / 2; rim.position.set(-30, 0.08, -3); root.add(rim);
  nav.rect(-33.9, -6.9, -26.1, 0.9, 1, 0.1);
  addInteract(parkGrass, { name: 'Kolam bebek', icon: '🦆', x: -30, z: -3, spot: [-30, 1.6], face: Math.PI, kind: 'pond', actions: ['lihat_bebek'] });
  audioSpots.push({ kind: 'air', pos: new THREE.Vector3(-30, 0.5, -3) });
  // bebek
  const duckMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.5 });
  const ducks = [];
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), duckMat); b.scale.set(1.3, 0.8, 1); d.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), duckMat); h.position.set(0.18, 0.15, 0); d.add(h);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0xff8c1a })); beak.rotation.z = -Math.PI / 2; beak.position.set(0.3, 0.14, 0); d.add(beak);
    d.position.set(-30, 0.1, -3); d.userData.phase = i * 2.1;
    root.add(d); ducks.push(d);
  }
  const swing = PROPS.swing();
  place(swing, -20, -5, 0, { block: [2.8, 1.2] });
  const swingIt = addInteract(swing, { name: 'Ayunan', icon: '🎠', x: -20, z: -5, spot: [-20, -3.6], face: 0, kind: 'swing', actions: ['ayunan'] });
  swingIt.seat = swing.userData.seat;
  place(PROPS.slide(), -24, -7, 0, { block: [1, 3] });
  addInteract(root.children[root.children.length - 1], { name: 'Perosotan', icon: '🛝', x: -24, z: -7, spot: [-24, -5], face: Math.PI, kind: 'slide', actions: ['perosotan'] });
  const bench = PROPS.bench();
  place(bench, -22, 3.5, Math.PI, { block: [1.8, 0.6] });
  addInteract(bench, { name: 'Bangku taman', icon: '🪑', x: -22, z: 3.5, spot: [-22, 2.6], face: Math.PI, kind: 'bench', actions: ['duduk_taman'], sit: { x: -22, z: 3.4, rot: Math.PI } });
  for (const [x, z, s] of [[-16, -9, 1.2], [-36, -8, 1.3], [-38, 4, 1], [-34, 7, 1.2], [-16, 7, 1], [-26, 7.5, 1.1], [-41, -2, 1.3], [-12, -12, 1]]) {
    const t = PROPS.tree(s, (Math.abs(x) + Math.abs(z)) % 5);
    place(t, x, z, 0, { block: [0.7, 0.7] });
    audioSpots.push({ kind: 'burung', pos: new THREE.Vector3(x, 4, z) });
  }
  audioSpots.push({ kind: 'jangkrik', pos: new THREE.Vector3(-28, 0.3, 4) });
  audioSpots.push({ kind: 'jangkrik', pos: new THREE.Vector3(6, 0.3, -8) });
  for (const [x, z] of [[-18, 1], [-27, 6], [-35, 0]]) place(PROPS.flowers(), x, z, 0);
  const parkSign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ map: signTexture('Taman Kota', { bg: '#3d7a2f', icon: '🌳' }) }));
  parkSign.position.set(-14.5, 1.6, 9.0); root.add(parkSign);
  root.add(cyl(0.05, 0.05, 1.4, M.woodDark, -15.6, 0.7, 9.0), cyl(0.05, 0.05, 1.4, M.woodDark, -13.4, 0.7, 9.0));

  // ---------- Lampu jalan ----------
  for (const x of [-34, -18, -6, 8, 22, 34]) {
    const l = PROPS.streetLamp();
    place(l, x, 10.2, 0, { block: [0.3, 0.3] });
    emissives.push({ material: l.userData.bulb.material, strength: 4 });
    if (Math.abs(x) < 25) {
      const pl = new THREE.PointLight(0xffc98a, 18, 14, 1.8);
      pl.position.set(x, 3.9, 11.0);
      root.add(pl);
      nightLights.push(pl);
    }
  }

  // ---------- Mobil yang lewat ----------
  const cars = [];
  [[0xb7323a, 13.5, -1, -20], [0x2c5d8f, 16.5, 1, 10], [0xe9e9e9, 13.5, -1, 30]].forEach(([c, z, dir, x]) => {
    const car = PROPS.car(c);
    car.position.set(x, 0, z); car.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    car.userData = { dir, speed: 7 + Math.random() * 2, z };
    root.add(car);
    cars.push(car);
    audioSpots.push({ kind: 'mobil', obj: car });
  });

  // posisi masuk & penting
  const spots = {
    spawn: [0, 4.5],
    door: [0, 6.9],
    shop: [-11, 20.2],
    work: [12, 20.2],
    park: [-20, -2],
    grandparents: [18.5, 4.8],
  };

  const skip = new Set([...walls.map((w) => w.group), ...roofs, ...cars, ...ducks, ...tvScreens, ...nightLights]);
  for (const it of interactables) skip.add(it.object);
  const merged = mergeStatic(root, skip);
  root.userData.merged = merged;

  return { root, nav, interactables, walls, roofs, nightLights, emissives, audioSpots, cars, ducks, tvScreens, spots, house };
}

/** Animasi lingkungan: mobil, bebek, lampu, TV. */
export function updateTown(town, dt, t, { night, blockers = [] }) {
  for (const car of town.cars) {
    const d = car.userData;
    // berhenti bila ada orang di jalan di depan mobil
    const ahead = blockers.some((p) => Math.abs(p.z - d.z) < 2.6 && (p.x - car.position.x) * d.dir > 0 && (p.x - car.position.x) * d.dir < 9 && p.z > 12 && p.z < 18);
    const target = ahead ? 0 : d.speed;
    d.v = (d.v ?? target) + (target - (d.v ?? target)) * Math.min(1, dt * 2);
    car.position.x += d.v * d.dir * dt;
    if (car.position.x > 60) car.position.x = -60;
    if (car.position.x < -60) car.position.x = 60;
  }
  town.ducks.forEach((dk, i) => {
    const a = t * 0.25 + dk.userData.phase;
    dk.position.set(-30 + Math.cos(a) * (1.5 + i * 0.6), 0.1 + Math.sin(t * 2 + i) * 0.015, -3 + Math.sin(a) * (1.5 + i * 0.6));
    dk.rotation.y = -a - Math.PI / 2 + Math.PI;
  });
  if (town._night !== night) {
    town._night = night;
    for (const e of town.emissives) {
      if (e.map && !e.material.emissiveMap) { e.material.emissiveMap = e.material.map; e.material.emissive.setHex(0xffffff); e.material.needsUpdate = true; }
      e.material.emissiveIntensity = night ? e.strength : 0;
    }
  }
}

/** Dinding potong (cutaway): dinding yang menghadap kamera direndahkan. */
export function updateWalls(town, camera, mode, simInside) {
  const camDir = new THREE.Vector3();
  for (const w of town.walls) {
    let low = false;
    if (mode === 'rendah') low = true;
    else if (mode === 'potong') {
      if (w.exterior) {
        camDir.copy(camera.position).sub(w.center).setY(0).normalize();
        low = camDir.dot(w.out) > 0.2;
      } else {
        low = true;
      }
    }
    const target = low ? 0.13 : 1;
    const s = w.group.scale.y;
    w.group.scale.y = s + (target - s) * 0.25;
  }
  for (const r of town.roofs) r.visible = mode === 'penuh' || !simInside;
}
