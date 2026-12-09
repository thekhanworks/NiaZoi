// Pembuat perabot dan properti 3D prosedural (PBR) yang dipakai rumah, toko, dan taman.
import * as THREE from 'three';
import { TEX, pbr } from '../engine/textures.js';

const M = {};
export function mats() {
  if (M.ready) return M;
  M.wood = pbr(TEX.wood('#8a5a35'), { repeat: 1, roughness: 1 });
  M.woodDark = pbr(TEX.wood('#4f3322'), { repeat: 1, roughness: 1 });
  M.woodLight = pbr(TEX.wood('#c29a6b'), { repeat: 1, roughness: 1 });
  M.white = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.35 });
  M.ceramic = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, roughness: 0.25, metalness: 0.9 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.3, metalness: 0.2 });
  M.screen = new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.05, metalness: 0.1, emissive: 0x000000 });
  M.fabricGreen = pbr(TEX.fabric('#3e6b52'), { repeat: 3 });
  M.fabricBlue = pbr(TEX.fabric('#4f6d8f'), { repeat: 3 });
  M.fabricCream = pbr(TEX.fabric('#e9e0cf'), { repeat: 3 });
  M.fabricRed = pbr(TEX.fabric('#b5483f'), { repeat: 3 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe8f5, roughness: 0.05, metalness: 0, transmission: 0.9, thickness: 0.02, transparent: true, opacity: 0.35, depthWrite: false });
  M.leaf = new THREE.MeshStandardMaterial({ color: 0x3f7a35, roughness: 0.85 });
  M.leaf2 = new THREE.MeshStandardMaterial({ color: 0x5c9440, roughness: 0.85 });
  M.bark = pbr(TEX.wood('#5a4030'), { repeat: 1 });
  M.pot = new THREE.MeshStandardMaterial({ color: 0xb4643c, roughness: 0.8 });
  M.plastic = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 });
  M.bulb = new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.3 });
  M.ready = true;
  return M;
}

export function box(w, h, d, mat, x = 0, y = 0, z = 0, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = receive;
  return m;
}

export function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function rounded(w, h, d, r, mat, x, y, z) {
  const shape = new THREE.Shape();
  const hw = w / 2 - r, hd = d / 2 - r;
  shape.moveTo(-hw, -d / 2); shape.lineTo(hw, -d / 2); shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
  shape.lineTo(w / 2, hd); shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2); shape.lineTo(-hw, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd); shape.lineTo(-w / 2, -hd); shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Semua perabot menghadap +Z secara lokal (depan = +Z).
export const PROPS = {
  bed({ w = 1.6, l = 2.1, color = M.fabricCream, blanket = M.fabricBlue } = {}) {
    mats();
    const g = new THREE.Group();
    g.add(box(w + 0.1, 0.3, l + 0.1, M.woodDark, 0, 0.2, 0));
    g.add(rounded(w, 0.25, l, 0.08, color, 0, 0.48, 0));
    g.add(rounded(w - 0.02, 0.08, l * 0.62, 0.05, blanket, 0, 0.64, l * 0.18));
    g.add(box(w + 0.1, 1.0, 0.08, M.woodDark, 0, 0.6, -l / 2 - 0.02));
    for (const sx of w > 1.2 ? [-0.38, 0.38] : [0]) g.add(rounded(0.55, 0.14, 0.35, 0.07, M.white, sx * w / 1.6 * 1.0, 0.68, -l / 2 + 0.3));
    return g;
  },
  wardrobe() {
    mats();
    const g = new THREE.Group();
    g.add(box(1.6, 2.1, 0.6, M.woodLight, 0, 1.05, 0));
    g.add(box(0.02, 1.9, 0.02, M.woodDark, 0, 1.1, 0.31));
    for (const sx of [-0.12, 0.12]) g.add(cyl(0.015, 0.015, 0.25, M.steel, sx, 1.1, 0.33));
    return g;
  },
  mirror() {
    mats();
    const g = new THREE.Group();
    g.add(box(0.7, 1.0, 0.04, M.woodLight, 0, 1.55, 0));
    const glass = box(0.6, 0.9, 0.01, new THREE.MeshStandardMaterial({ color: 0xdde6ee, metalness: 1, roughness: 0.02 }), 0, 1.55, 0.025, { cast: false });
    g.add(glass);
    g.add(box(0.8, 0.85, 0.5, M.white, 0, 0.42, 0.05));
    g.add(cyl(0.2, 0.15, 0.1, M.ceramic, 0, 0.88, 0.08));
    g.add(cyl(0.015, 0.015, 0.2, M.steel, 0, 0.98, -0.12));
    return g;
  },
  shower() {
    mats();
    const g = new THREE.Group();
    g.add(box(1.1, 0.08, 1.1, M.ceramic, 0, 0.04, 0));
    const glass = box(1.1, 1.9, 0.02, M.glass, 0, 1.0, 0.55, { cast: false });
    const glass2 = box(0.02, 1.9, 1.1, M.glass, 0.55, 1.0, 0, { cast: false });
    g.add(glass, glass2);
    g.add(cyl(0.015, 0.015, 1.9, M.steel, -0.45, 1.05, -0.45));
    g.add(cyl(0.12, 0.12, 0.03, M.steel, -0.3, 2.0, -0.3));
    return g;
  },
  fridge() {
    mats();
    const g = new THREE.Group();
    g.add(rounded(0.75, 1.85, 0.7, 0.04, M.steel, 0, 0.95, 0));
    g.add(box(0.02, 0.5, 0.03, M.black, 0.28, 1.3, 0.37));
    g.add(box(0.02, 0.3, 0.03, M.black, 0.28, 0.6, 0.37));
    return g;
  },
  stove() {
    mats();
    const g = new THREE.Group();
    g.add(box(0.8, 0.88, 0.65, M.white, 0, 0.44, 0));
    g.add(box(0.8, 0.03, 0.65, M.black, 0, 0.9, 0));
    for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) g.add(cyl(0.09, 0.09, 0.02, M.steel, x, 0.92, z, 16));
    g.add(box(0.6, 0.35, 0.02, M.black, 0, 0.45, 0.33));
    g.add(cyl(0.16, 0.14, 0.14, M.steel, 0.2, 0.99, 0.15));
    return g;
  },
  counter(len = 1.6) {
    mats();
    const g = new THREE.Group();
    g.add(box(len, 0.86, 0.62, M.woodLight, 0, 0.43, 0));
    g.add(box(len + 0.04, 0.04, 0.66, new THREE.MeshPhysicalMaterial({ color: 0x2c2f33, roughness: 0.15, clearcoat: 1 }), 0, 0.88, 0));
    g.add(cyl(0.16, 0.16, 0.15, M.ceramic, -len / 4, 0.97, 0, 18));
    return g;
  },
  table({ w = 1.6, d = 0.9 } = {}) {
    mats();
    const g = new THREE.Group();
    g.add(rounded(w, 0.05, d, 0.06, M.wood, 0, 0.76, 0));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.06, 0.74, 0.06, M.woodDark, x * (w / 2 - 0.1), 0.37, z * (d / 2 - 0.1)));
    g.add(cyl(0.12, 0.12, 0.02, M.ceramic, 0, 0.8, 0));
    const fruit = [0xd62828, 0xf4a259, 0x6a994e];
    fruit.forEach((c, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), M.plastic(c)); s.position.set(-0.05 + i * 0.05, 0.85, (i % 2) * 0.04); s.castShadow = true; g.add(s); });
    return g;
  },
  chair() {
    mats();
    const g = new THREE.Group();
    g.add(box(0.45, 0.05, 0.45, M.wood, 0, 0.46, 0));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.04, 0.46, 0.04, M.woodDark, x * 0.19, 0.23, z * 0.19));
    g.add(box(0.45, 0.5, 0.04, M.wood, 0, 0.74, -0.2));
    return g;
  },
  sofa(mat) {
    mats();
    const m = mat ?? M.fabricGreen;
    const g = new THREE.Group();
    g.add(rounded(2.1, 0.4, 0.9, 0.08, m, 0, 0.25, 0));
    g.add(rounded(2.1, 0.55, 0.22, 0.08, m, 0, 0.7, -0.36));
    for (const sx of [-1, 1]) g.add(rounded(0.22, 0.35, 0.9, 0.08, m, sx * 1.0, 0.55, 0));
    for (const sx of [-0.5, 0.5]) g.add(rounded(0.95, 0.14, 0.66, 0.06, m, sx, 0.52, 0.08));
    for (const sx of [-1, 1]) g.add(box(0.05, 0.08, 0.05, M.woodDark, sx * 0.95, 0.04, 0.35));
    return g;
  },
  tv() {
    mats();
    const g = new THREE.Group();
    g.add(box(1.8, 0.5, 0.45, M.woodDark, 0, 0.25, 0));
    const screen = box(1.45, 0.82, 0.04, M.screen, 0, 1.05, 0);
    g.add(screen);
    g.add(box(1.5, 0.86, 0.03, M.black, 0, 1.05, -0.03));
    g.userData.screen = screen;
    return g;
  },
  bookshelf() {
    mats();
    const g = new THREE.Group();
    g.add(box(1.4, 1.9, 0.35, M.wood, 0, 0.95, 0));
    const colors = [0xb23a48, 0x2b4162, 0xf2c14e, 0x4d9078, 0xe9724c, 0x7d5ba6];
    for (let r = 0; r < 4; r++) {
      g.add(box(1.32, 0.02, 0.3, M.woodDark, 0, 0.25 + r * 0.45, 0.03));
      let x = -0.6;
      while (x < 0.55) {
        const w = 0.04 + Math.random() * 0.05, h = 0.24 + Math.random() * 0.12;
        g.add(box(w, h, 0.22, M.plastic(colors[Math.floor(Math.random() * colors.length)]), x + w / 2, 0.26 + r * 0.45 + h / 2, 0.04));
        x += w + 0.01;
      }
    }
    return g;
  },
  toybox(color = 0xe07a5f) {
    mats();
    const g = new THREE.Group();
    g.add(rounded(0.9, 0.5, 0.5, 0.05, M.plastic(color), 0, 0.25, 0));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), M.plastic(0x3a86ff));
    ball.position.set(0.25, 0.62, 0); ball.castShadow = true;
    const bear = new THREE.Group();
    const fur = M.plastic(0xa47148);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), fur); body.position.y = 0.62;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), fur); head.position.y = 0.78;
    bear.add(body, head); bear.position.x = -0.2;
    g.add(ball, bear);
    return g;
  },
  rug(r = 1.4, color = '#c98b5a') {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), pbr(TEX.fabric(color), { repeat: 4 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true;
    const g = new THREE.Group(); g.add(m);
    return g;
  },
  plant() {
    mats();
    const g = new THREE.Group();
    g.add(cyl(0.18, 0.13, 0.35, M.pot, 0, 0.17, 0));
    for (let i = 0; i < 9; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), i % 2 ? M.leaf : M.leaf2);
      l.position.set(Math.cos(i * 1.3) * 0.12, 0.5 + (i % 3) * 0.12, Math.sin(i * 1.3) * 0.12);
      l.scale.set(0.8, 1.3, 0.5); l.rotation.y = i; l.castShadow = true;
      g.add(l);
    }
    return g;
  },
  lamp() {
    mats();
    const g = new THREE.Group();
    g.add(cyl(0.18, 0.2, 0.03, M.black, 0, 0.015, 0));
    g.add(cyl(0.015, 0.015, 1.5, M.steel, 0, 0.77, 0));
    const shade = cyl(0.2, 0.28, 0.3, new THREE.MeshStandardMaterial({ color: 0xf3ead7, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0 }), 0, 1.55, 0);
    g.add(shade);
    g.userData.glow = shade.material;
    return g;
  },
  desk() {
    mats();
    const g = PROPS.table({ w: 1.3, d: 0.65 });
    g.add(box(0.4, 0.3, 0.02, M.plastic(0x2a9d8f), 0.2, 0.92, -0.15));
    g.add(PROPS.chair().translateZ(0.5).rotateY(Math.PI));
    return g;
  },
  piano() {
    mats();
    const g = new THREE.Group();
    g.add(box(1.5, 1.2, 0.6, M.black, 0, 0.6, -0.1));
    g.add(box(1.4, 0.06, 0.25, M.white, 0, 0.78, 0.3));
    for (let i = 0; i < 10; i++) g.add(box(0.05, 0.05, 0.14, M.black, -0.6 + i * 0.13, 0.82, 0.25));
    return g;
  },
  aquarium() {
    mats();
    const g = new THREE.Group();
    g.add(box(1.0, 0.7, 0.4, M.woodDark, 0, 0.35, 0));
    g.add(box(0.95, 0.5, 0.36, new THREE.MeshPhysicalMaterial({ color: 0x8fd3f5, transmission: 0.7, transparent: true, opacity: 0.55, roughness: 0.05 }), 0, 0.96, 0, { cast: false }));
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M.plastic([0xff8c42, 0xffd23f, 0xee4266, 0x3bceac][i]));
      f.scale.set(1.6, 1, 0.6); f.position.set(-0.3 + i * 0.2, 0.9 + (i % 2) * 0.12, 0);
      g.add(f);
    }
    return g;
  },
  swing() {
    mats();
    const g = new THREE.Group();
    const frame = new THREE.MeshStandardMaterial({ color: 0x2f6690, roughness: 0.4, metalness: 0.6 });
    for (const sx of [-1.2, 1.2]) {
      for (const sz of [-0.6, 0.6]) {
        const leg = cyl(0.05, 0.05, 2.6, frame, sx, 1.2, sz * 0.5);
        leg.rotation.x = sz > 0 ? -0.25 : 0.25;
        g.add(leg);
      }
    }
    const top = cyl(0.05, 0.05, 2.5, frame, 0, 2.45, 0); top.rotation.z = Math.PI / 2; g.add(top);
    const seat = new THREE.Group();
    seat.position.set(0, 2.45, 0);
    const rope = new THREE.MeshStandardMaterial({ color: 0x9a8c73, roughness: 1 });
    for (const sx of [-0.25, 0.25]) seat.add(cyl(0.012, 0.012, 1.9, rope, sx, -0.95, 0, 6));
    seat.add(box(0.6, 0.05, 0.28, M.plastic(0xe63946), 0, -1.9, 0));
    g.add(seat);
    g.userData.seat = seat;
    return g;
  },
  bench() {
    mats();
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) g.add(box(1.8, 0.04, 0.12, M.wood, 0, 0.46, -0.18 + i * 0.13));
    for (let i = 0; i < 2; i++) g.add(box(1.8, 0.1, 0.04, M.wood, 0, 0.7 + i * 0.16, -0.26));
    const iron = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.4 });
    for (const sx of [-0.8, 0.8]) g.add(box(0.06, 0.46, 0.5, iron, sx, 0.23, 0));
    return g;
  },
  slide() {
    mats();
    const g = new THREE.Group();
    const c = M.plastic(0xffb703);
    g.add(box(0.8, 0.06, 0.8, M.plastic(0x219ebc), 0, 1.4, -1.0));
    for (const [x, z] of [[-0.35, -1.35], [0.35, -1.35], [-0.35, -0.65], [0.35, -0.65]]) g.add(cyl(0.04, 0.04, 1.4, M.steel, x, 0.7, z));
    const s = box(0.6, 0.05, 2.2, c, 0, 0.75, 0.4); s.rotation.x = 0.62; g.add(s);
    for (let i = 0; i < 5; i++) g.add(box(0.7, 0.04, 0.05, M.steel, 0, 0.25 + i * 0.27, -1.45));
    return g;
  },
  tree(scale = 1, seed = 0) {
    mats();
    const g = new THREE.Group();
    const h = (3 + (seed % 3) * 0.6) * scale;
    const trunk = cyl(0.13 * scale, 0.22 * scale, h, M.bark, 0, h / 2, 0, 10);
    g.add(trunk);
    const n = 6 + (seed % 4);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + seed, r = (0.6 + ((seed * 7 + i * 3) % 5) * 0.12) * scale;
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry((0.9 + ((i * 13 + seed) % 4) * 0.15) * scale, 1), i % 2 ? M.leaf : M.leaf2);
      blob.position.set(Math.cos(a) * r, h + Math.sin(i * 2.1) * 0.5 * scale, Math.sin(a) * r);
      blob.rotation.set(i, i * 2, 0);
      blob.castShadow = true; blob.receiveShadow = true;
      g.add(blob);
    }
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * scale, 1), M.leaf2);
    crown.position.y = h + 0.8 * scale; crown.castShadow = true;
    g.add(crown);
    return g;
  },
  bush(color = 0x4a7c3a) {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + i * 0.05, 1), m);
      b.position.set(Math.cos(i * 1.7) * 0.3, 0.35, Math.sin(i * 1.7) * 0.3);
      b.castShadow = true; g.add(b);
    }
    return g;
  },
  flowers() {
    const g = new THREE.Group();
    const cols = [0xff5d8f, 0xffd166, 0xffffff, 0xc77dff, 0xff7b00];
    const stem = new THREE.MeshStandardMaterial({ color: 0x3d7a2f });
    for (let i = 0; i < 14; i++) {
      const x = (Math.random() - 0.5) * 1.6, z = (Math.random() - 0.5) * 0.5;
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4), stem); s.position.set(x, 0.15, z);
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.6 }));
      f.position.set(x, 0.32, z); f.scale.y = 0.6;
      g.add(s, f);
    }
    return g;
  },
  streetLamp() {
    mats();
    const g = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({ color: 0x2b2d2f, metalness: 0.7, roughness: 0.4 });
    g.add(cyl(0.08, 0.12, 4.2, iron, 0, 2.1, 0, 10));
    const arm = cyl(0.04, 0.04, 0.9, iron, 0, 4.15, 0.4, 8); arm.rotation.x = Math.PI / 2; g.add(arm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M.bulb.clone());
    bulb.position.set(0, 4.05, 0.8);
    g.add(bulb);
    g.userData.bulb = bulb;
    return g;
  },
  car(color = 0xb7323a) {
    mats();
    const g = new THREE.Group();
    const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
    g.add(rounded(1.8, 0.55, 4.0, 0.18, paint, 0, 0.62, 0));
    g.add(rounded(1.6, 0.5, 2.1, 0.2, paint, 0, 1.12, -0.2));
    const win = new THREE.MeshPhysicalMaterial({ color: 0x1d2630, metalness: 0.2, roughness: 0.05, clearcoat: 1 });
    g.add(box(1.62, 0.38, 1.9, win, 0, 1.14, -0.2, { cast: false }));
    const tire = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    for (const [x, z] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) {
      const w = cyl(0.34, 0.34, 0.24, tire, x, 0.34, z, 18); w.rotation.z = Math.PI / 2; g.add(w);
      const hub = cyl(0.18, 0.18, 0.25, M.steel, x, 0.34, z, 12); hub.rotation.z = Math.PI / 2; g.add(hub);
    }
    const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 0.4 });
    for (const sx of [-0.6, 0.6]) g.add(box(0.35, 0.12, 0.05, head, sx, 0.75, 2.0));
    const tail = new THREE.MeshStandardMaterial({ color: 0x880000, emissive: 0xff2222, emissiveIntensity: 0.4 });
    for (const sx of [-0.6, 0.6]) g.add(box(0.35, 0.12, 0.05, tail, sx, 0.78, -2.0));
    return g;
  },
  bike() {
    mats();
    const g = new THREE.Group();
    const frame = M.plastic(0x2a9d8f);
    for (const z of [-0.5, 0.5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24), M.black); w.position.set(0, 0.32, z); w.rotation.y = Math.PI / 2; g.add(w); }
    const bar = box(0.04, 0.04, 1.0, frame, 0, 0.6, 0); g.add(bar);
    g.add(box(0.2, 0.05, 0.25, M.black, 0, 0.75, -0.25));
    g.add(box(0.5, 0.03, 0.03, M.steel, 0, 0.85, 0.45));
    return g;
  },
};
