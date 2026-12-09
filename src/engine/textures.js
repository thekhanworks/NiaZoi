// Tekstur PBR prosedural (warna + normal map dari height) supaya material terasa nyata
// tanpa aset berlisensi. Semua dibuat di canvas saat start, lalu di-cache.
import * as THREE from 'three';

const cache = new Map();

function hash(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y, seed, period) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const w = (a) => ((a % period) + period) % period;
  const s = (t) => t * t * (3 - 2 * t);
  const a = hash(w(xi), w(yi), seed), b = hash(w(xi + 1), w(yi), seed);
  const c = hash(w(xi), w(yi + 1), seed), d = hash(w(xi + 1), w(yi + 1), seed);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
}

/** fbm yang tileable pada ukuran `size`. */
function fbm(x, y, size, seed, octaves = 5, base = 8) {
  let v = 0, amp = 0.5, f = base;
  for (let o = 0; o < octaves; o++) {
    v += amp * valueNoise((x / size) * f, (y / size) * f, seed + o * 17, f);
    amp *= 0.5; f *= 2;
  }
  return v;
}

/**
 * Buat set tekstur. paint(x, y) → { r, g, b, h, rough } (0..1).
 */
function makeSet(key, size, paint, { repeat = 1, normalStrength = 2 } = {}) {
  if (cache.has(key)) return cache.get(key);
  const color = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = paint(x, y);
      const i = y * size + x;
      color[i * 4] = p.r * 255; color[i * 4 + 1] = p.g * 255; color[i * 4 + 2] = p.b * 255; color[i * 4 + 3] = 255;
      height[i] = p.h ?? 0.5;
      const r = (p.rough ?? 0.8) * 255;
      rough[i * 4] = 255; rough[i * 4 + 1] = r; rough[i * 4 + 2] = 0; rough[i * 4 + 3] = 255; // G = roughness
    }
  }
  const normal = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hl = height[y * size + ((x - 1 + size) % size)], hr = height[y * size + ((x + 1) % size)];
      const hu = height[((y - 1 + size) % size) * size + x], hd = height[((y + 1) % size) * size + x];
      let nx = (hl - hr) * normalStrength, ny = (hu - hd) * normalStrength, nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len; nz /= len;
      const i = (y * size + x) * 4;
      normal[i] = (nx * 0.5 + 0.5) * 255; normal[i + 1] = (ny * 0.5 + 0.5) * 255; normal[i + 2] = (nz * 0.5 + 0.5) * 255; normal[i + 3] = 255;
    }
  }
  const tex = (data, srgb) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  const set = { map: tex(color, true), normalMap: tex(normal, false), roughnessMap: tex(rough, false) };
  cache.set(key, set);
  return set;
}

const hex = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b].map((v) => Math.pow(v, 1 / 2.2)); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (arr, h, rough) => ({ r: arr[0], g: arr[1], b: arr[2], h, rough });

export const TEX = {
  grass() {
    const a = hex('#4b7a2e'), b = hex('#7ea34a'), dry = hex('#9c9256');
    return makeSet('grass', 256, (x, y) => {
      const n = fbm(x, y, 256, 1, 5, 6), blades = hash(x, y, 9);
      const d = fbm(x, y, 256, 3, 3, 2);
      let c = mix(a, b, n * 0.9 + blades * 0.3);
      c = mix(c, dry, Math.max(0, d - 0.55) * 1.5);
      return rgb(c, n * 0.6 + blades * 0.4, 0.95);
    }, { normalStrength: 3 });
  },
  wood(tone = '#8a5a35') {
    const base = hex(tone), dark = mix(base, [0.1, 0.06, 0.03], 0.45);
    return makeSet(`wood${tone}`, 256, (x, y) => {
      const plank = Math.floor(y / 32), local = y % 32;
      const off = hash(plank, 0, 4) * 256;
      const grain = fbm(x * 0.15 + off, y * 4, 256, plank + 11, 4, 4);
      const ring = Math.sin((x + off) * 0.06 + grain * 12) * 0.5 + 0.5;
      let c = mix(base, dark, ring * 0.35 + grain * 0.3);
      c = mix(c, base.map((v) => v * (0.85 + hash(plank, 1, 7) * 0.3)), 0.5);
      const seam = local < 1 || (x + Math.floor(hash(plank, 3, 2) * 256)) % 256 < 1 ? 1 : 0;
      if (seam) c = c.map((v) => v * 0.45);
      return rgb(c, seam ? 0 : 0.6 + grain * 0.2, 0.45 + grain * 0.25);
    }, { normalStrength: 4 });
  },
  tiles(tone = '#e9e4da', grout = '#b8b1a5', n = 4) {
    const base = hex(tone), g = hex(grout);
    return makeSet(`tiles${tone}${n}`, 256, (x, y) => {
      const s = 256 / n, lx = x % s, ly = y % s;
      const edge = lx < 2 || ly < 2;
      const tile = hash(Math.floor(x / s), Math.floor(y / s), 5);
      const spot = fbm(x, y, 256, 8, 3, 8);
      const c = edge ? g : mix(base, base.map((v) => v * 0.9), tile * 0.5 + spot * 0.3);
      return rgb(c, edge ? 0 : 1, edge ? 0.9 : 0.18 + spot * 0.12);
    }, { normalStrength: 3 });
  },
  asphalt() {
    const a = hex('#3a3b3d'), b = hex('#505153');
    return makeSet('asphalt', 256, (x, y) => {
      const n = fbm(x, y, 256, 21, 5, 16), grit = hash(x, y, 3);
      return rgb(mix(a, b, n * 0.7 + grit * 0.3), grit * 0.6 + n * 0.4, 0.85 - grit * 0.15);
    }, { normalStrength: 2.5 });
  },
  pavers() {
    const a = hex('#a8a39a'), b = hex('#8d887f');
    return makeSet('pavers', 256, (x, y) => {
      const row = Math.floor(y / 32), ox = row % 2 ? 32 : 0;
      const lx = (x + ox) % 64, ly = y % 32;
      const edge = lx < 2 || ly < 2;
      const n = fbm(x, y, 256, 31, 4, 8);
      const tint = hash(Math.floor((x + ox) / 64), row, 1);
      return rgb(edge ? b.map((v) => v * 0.6) : mix(a, b, tint * 0.6 + n * 0.3), edge ? 0 : 0.7 + n * 0.3, 0.8);
    }, { normalStrength: 3 });
  },
  plaster(tone = '#efe8dc') {
    const base = hex(tone);
    return makeSet(`plaster${tone}`, 256, (x, y) => {
      const n = fbm(x, y, 256, 41, 5, 10);
      return rgb(base.map((v) => v * (0.94 + n * 0.08)), n, 0.9);
    }, { normalStrength: 1.2 });
  },
  brick(tone = '#9c4a33') {
    const base = hex(tone), mortar = hex('#cfc6b8');
    return makeSet(`brick${tone}`, 256, (x, y) => {
      const row = Math.floor(y / 16), ox = row % 2 ? 16 : 0;
      const lx = (x + ox) % 32, ly = y % 16;
      const edge = lx < 2 || ly < 2;
      const b = hash(Math.floor((x + ox) / 32), row, 2);
      const n = fbm(x, y, 256, 51, 4, 16);
      const c = edge ? mortar : mix(base, base.map((v) => v * 0.7), b * 0.6 + n * 0.4);
      return rgb(c, edge ? 0 : 0.8 + n * 0.2, 0.85);
    }, { normalStrength: 4 });
  },
  roof(tone = '#7b3b2a') {
    const base = hex(tone);
    return makeSet(`roof${tone}`, 256, (x, y) => {
      const row = Math.floor(y / 21), ox = row % 2 ? 16 : 0;
      const lx = (x + ox) % 32, ly = y % 21;
      const n = fbm(x, y, 256, 61, 4, 8);
      const shade = ly / 21;
      const c = base.map((v) => v * (0.7 + shade * 0.4 + hash(Math.floor((x + ox) / 32), row, 6) * 0.15));
      return rgb(lx < 1 ? c.map((v) => v * 0.5) : c, shade + n * 0.2, 0.7);
    }, { normalStrength: 5 });
  },
  fabric(tone = '#3e6b52') {
    const base = hex(tone);
    return makeSet(`fabric${tone}`, 128, (x, y) => {
      const weave = ((x % 4 < 2) ^ (y % 4 < 2)) ? 1 : 0;
      const n = fbm(x, y, 128, 71, 3, 8);
      return rgb(base.map((v) => v * (0.88 + weave * 0.08 + n * 0.08)), weave * 0.5 + n * 0.5, 0.95);
    }, { normalStrength: 1.5 });
  },
  water() {
    return makeSet('water', 128, (x, y) => {
      const n = fbm(x, y, 128, 81, 4, 4);
      return rgb([0.2, 0.42, 0.5], n, 0.05);
    }, { normalStrength: 1.2 });
  },
};

/** MeshStandardMaterial dari set tekstur dengan skala repeat per material. */
export function pbr(set, { repeat = 1, color = 0xffffff, roughness = 1, metalness = 0, normalScale = 1, envMapIntensity = 1 } = {}) {
  const clone = (t) => { const c = t.clone(); c.repeat.set(repeat, repeat); c.needsUpdate = true; return c; };
  return new THREE.MeshStandardMaterial({
    map: clone(set.map), normalMap: clone(set.normalMap), roughnessMap: clone(set.roughnessMap),
    normalScale: new THREE.Vector2(normalScale, normalScale), color, roughness, metalness, envMapIntensity,
  });
}

/** Tekstur kanvas untuk papan nama toko. */
export function signTexture(text, { bg = '#2b2f3a', fg = '#ffffff', icon = '' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.font = 'bold 56px "Avenir Next", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${icon} ${text}`.trim(), 256, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
