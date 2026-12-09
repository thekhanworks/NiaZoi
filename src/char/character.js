// Karakter: satu kerangka manusia bersama (Quaternius UAL, CC0) untuk semua usia lewat slider
// ukuran tubuh (PDF: "Satu kerangka manusia bersama"). Baju digambar oleh shader region di atas
// pose ikat (bind pose), jadi 37 baju tidak butuh mesh terpisah dan tidak pernah tembus badan.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { clothById } from '../game/catalog.js';

const MODEL_URL = `${import.meta.env?.BASE_URL ?? './'}assets/models/AnimationLibrary_Godot_Standard.gltf`;
let base = null; // { scene, clips, head: {center, radius, front} }

export async function loadCharacterBase(onProgress) {
  if (base) return base;
  const gltf = await new GLTFLoader().loadAsync(MODEL_URL, (e) => onProgress?.(e.total ? e.loaded / e.total : 0));
  const clips = gltf.animations.map((c) => {
    const k = c.clone();
    k.tracks = k.tracks.filter((t) => !t.name.endsWith('.scale'));
    return k;
  });
  // Ukur kepala dari vertex bind pose untuk menaruh mata, rambut, dan topi.
  let mesh = null;
  gltf.scene.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  const pos = mesh.geometry.attributes.position;
  const box = new THREE.Box3();
  let frontZ = -Infinity;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (v.y > 1.6 && Math.abs(v.x) < 0.14) box.expandByPoint(v);
    if (v.y > 1.62 && v.y < 1.72 && Math.abs(v.x) < 0.03) frontZ = Math.max(frontZ, v.z);
  }
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const radius = Math.max(size.x, size.z) / 2;
  // permukaan depan wajah di ketinggian mulut
  const mouthY = center.y - radius * 0.4;
  let mouthZ = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (Math.abs(v.y - mouthY) < 0.015 && Math.abs(v.x) < 0.03) mouthZ = Math.max(mouthZ, v.z);
  }
  base = { scene: gltf.scene, clips, head: { center, radius, top: box.max.y, front: frontZ, mouthY, mouthZ: Number.isFinite(mouthZ) ? mouthZ : frontZ } };
  return base;
}

// ---------- Shader baju ----------
const CLOTH_VERT_PARS = /* glsl */`varying vec3 vBind;\n`;
const CLOTH_FRAG = /* glsl */`
varying vec3 vBind;
uniform vec3 uSkin, uTop, uTop2, uBottom, uBottom2, uShoes;
uniform float uTopPattern, uBottomPattern, uSleeve, uBottomLen, uShoeH, uDress, uSkirt, uTopLen;
float pat(float kind, vec3 p) {
  if (kind < 0.5) return 0.0;
  if (kind < 1.5) return step(0.55, fract(p.y * 13.0));
  if (kind < 2.5) { vec2 q = vec2(p.x + p.z * 0.7, p.y) * 16.0; vec2 f = fract(q) - 0.5; return step(length(f), 0.22); }
  if (kind < 3.5) { vec3 q = floor(p * 11.0); return mod(q.x + q.y + q.z, 2.0); }
  vec2 q = vec2(p.x + p.z * 0.7, p.y) * 9.0; vec2 f = fract(q) - 0.5; float a = atan(f.y, f.x);
  float r = 0.18 + 0.09 * cos(a * 5.0); return step(length(f), r);
}
`;

function makeSkinMaterial(u) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0, side: THREE.FrontSide });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = CLOTH_VERT_PARS + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBind = position;');
    shader.fragmentShader = CLOTH_FRAG + shader.fragmentShader
      .replace('#include <color_fragment>', /* glsl */`
#include <color_fragment>
vec3 p = vBind; float ax = abs(p.x);
bool arm = ax > 0.2 && p.y > 1.18;
float region = 0.0; // 0 kulit, 1 atasan, 2 bawahan, 3 sepatu
if (p.y < uShoeH) region = 3.0;
else if (arm) region = ax < uSleeve ? 1.0 : 0.0;
else if (p.y > uTopLen && p.y < 1.52) region = 1.0;
else if (p.y <= 1.0 && p.y > uBottomLen) region = 2.0;
if (uSkirt > 0.5 && !arm && p.y <= 1.0 && p.y > uBottomLen - 0.02) region = 2.0;
vec3 col = uSkin; float rough = 0.55;
if (region > 0.5 && region < 1.5) { col = mix(uTop, uTop2, pat(uTopPattern, p)); rough = 0.88; }
else if (region > 1.5 && region < 2.5) {
  if (uDress > 0.5) col = mix(uTop, uTop2, pat(uTopPattern, p));
  else col = mix(uBottom, uBottom2, pat(uBottomPattern, p));
  rough = 0.9;
}
else if (region > 2.5) { col = uShoes; rough = 0.45; }
diffuseColor.rgb = col;
`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = rough;');
  };
  mat.customProgramCacheKey = () => 'kk-cloth-v1';
  return mat;
}

const col = (hex) => new THREE.Color(hex);

export class Character {
  constructor(profileLike) {
    if (!base) throw new Error('loadCharacterBase() dulu');
    this.group = new THREE.Group(); // posisi & arah di dunia
    this.pose = new THREE.Group(); // offset untuk duduk/berbaring
    this.group.add(this.pose);
    this.model = SkeletonUtils.clone(base.scene);
    this.pose.add(this.model);
    this.u = {
      uSkin: { value: col('#eac0a0') }, uTop: { value: col('#c8362f') }, uTop2: { value: col('#fff') },
      uBottom: { value: col('#2e4a7a') }, uBottom2: { value: col('#2e4a7a') }, uShoes: { value: col('#f5f5f5') },
      uTopPattern: { value: 0 }, uBottomPattern: { value: 0 }, uSleeve: { value: 0.42 }, uBottomLen: { value: 0.09 },
      uShoeH: { value: 0.09 }, uDress: { value: 0 }, uSkirt: { value: 0 }, uTopLen: { value: 0.93 },
    };
    this.material = makeSkinMaterial(this.u);
    this.bones = {};
    this.model.traverse((o) => {
      if (o.isSkinnedMesh) {
        o.material = this.material;
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        this.mesh = o;
      }
      if (o.isBone) this.bones[o.name] = o;
    });
    this.mixer = new THREE.AnimationMixer(this.model);
    this.actions = {};
    for (const c of base.clips) this.actions[c.name] = this.mixer.clipAction(c);
    this.current = null;
    this.buildFace();
    this.hair = null; this.hat = null;
    this.ring = null;
    this.speed = 0;
    this.stepPhase = 0;
    this.expression = 'senang';
    this.apply(profileLike);
    this.play('Idle_Loop');
  }

  /** Taruh objek di pose ikat lalu tempel ke tulang kepala (bentuk ikut skala kepala). */
  attachToHead(obj) {
    this.mesh.skeleton.pose();
    this.model.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.group.matrixWorld).invert();
    obj.applyMatrix4(new THREE.Matrix4().copy(this.mesh.matrixWorld).premultiply(inv));
    this.group.add(obj);
    this.group.updateMatrixWorld(true);
    this.bones['DEF-head'].attach(obj);
  }

  buildFace() {
    const { center: c, radius: r, front } = base.head;
    const face = new THREE.Group();
    const white = new THREE.MeshStandardMaterial({ color: 0xf8f8f4, roughness: 0.25 });
    this.irisMat = new THREE.MeshStandardMaterial({ color: 0x3a2516, roughness: 0.2 });
    const pupil = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1 });
    this.browMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.8 });
    const fz = front - 0.004;
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.15, 16, 12), white);
      eye.position.set(c.x + sx * r * 0.36, c.y + r * 0.02, fz - r * 0.1);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(r * 0.105, 14, 10), this.irisMat);
      iris.position.set(0, 0, r * 0.1);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(r * 0.055, 10, 8), pupil);
      pu.position.set(0, 0, r * 0.155);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(r * 0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(r * 0.03, r * 0.04, r * 0.165);
      eye.add(iris, pu, glint);
      face.add(eye);
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.03, r * 0.22, 4, 8), this.browMat);
      brow.rotation.z = Math.PI / 2 + sx * 0.12;
      brow.position.set(c.x + sx * r * 0.36, c.y + r * 0.26, fz - r * 0.02);
      brow.userData.side = sx;
      face.add(brow);
      (this.brows ??= []).push(brow);
    }
    this.mouth = new THREE.Mesh(new THREE.TorusGeometry(r * 0.16, r * 0.025, 6, 16, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: 0x8a3b3b, roughness: 0.5 }));
    this.mouth.position.set(c.x, base.head.mouthY, base.head.mouthZ + r * 0.01);
    this.mouth.rotation.z = Math.PI + Math.PI * 0.1;
    face.add(this.mouth);
    this.noseMaterial = new THREE.MeshStandardMaterial({ color: 0xeac0a0, roughness: 0.55 });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 10, 8), this.noseMaterial);
    nose.position.set(c.x, c.y - r * 0.12, fz + r * 0.02);
    nose.scale.set(0.8, 1, 0.8);
    face.add(nose);
    for (const o of face.children) o.castShadow = false;
    this.attachToHead(face);
    this.face = face;
  }

  setExpression(kind) {
    this.expression = kind;
    const happy = kind === 'senang', sad = kind === 'sedih', surprised = kind === 'kaget' || kind === 'takut';
    this.mouth.rotation.z = happy ? Math.PI + Math.PI * 0.1 : sad ? Math.PI * 0.1 : Math.PI + Math.PI * 0.1;
    this.mouth.scale.set(surprised ? 0.6 : 1, surprised ? 1.6 : sad ? 0.8 : 1, 1);
    this.mouth.position.y = base.head.mouthY - (sad ? base.head.radius * 0.08 : 0);
    for (const b of this.brows) {
      b.rotation.z = Math.PI / 2 + b.userData.side * (sad ? -0.3 : surprised ? 0.0 : kind === 'takut' ? -0.2 : 0.12);
      b.position.y = base.head.center.y + base.head.radius * (surprised ? 0.34 : 0.26);
    }
  }

  buildHair(style, color) {
    if (this.hair) { this.hair.parent?.remove(this.hair); this.hair = null; }
    if (style === 'botak') return;
    const { center: c, radius: r } = base.head;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05 });
    this.hairMat = mat;
    const g = new THREE.Group();
    const thin = style === 'cepak';
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r * (thin ? 1.03 : 1.1), 32, 20, 0, Math.PI * 2, 0, Math.PI * (thin ? 0.42 : 0.55)), mat);
    cap.position.set(c.x, c.y + r * 0.08, c.z - r * 0.05);
    cap.rotation.x = -0.25;
    g.add(cap);
    const back = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 24, 16, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.4), mat);
    back.position.set(c.x, c.y, c.z - r * 0.12);
    back.scale.set(1, 1, 0.95);
    if (!thin) g.add(back);
    if (style === 'panjang') {
      const fall = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.75, r * 1.5, 6, 16), mat);
      fall.position.set(c.x, c.y - r * 0.9, c.z - r * 0.45);
      fall.scale.set(1.25, 1, 0.45);
      g.add(fall);
    }
    if (style === 'kuncir') {
      const tie = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 12, 10), mat);
      tie.position.set(c.x, c.y + r * 0.35, c.z - r * 1.05);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.22, r * 1.0, 6, 12), mat);
      tail.position.set(c.x, c.y - r * 0.4, c.z - r * 1.2);
      tail.rotation.x = 0.25;
      g.add(tie, tail);
    }
    if (style === 'sanggul') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(r * 0.45, 16, 12), mat);
      bun.position.set(c.x, c.y + r * 0.85, c.z - r * 0.55);
      g.add(bun);
    }
    if (style === 'keriting') {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2, b = 0.2 + (i % 3) * 0.25;
        const s = new THREE.Mesh(new THREE.SphereGeometry(r * 0.3, 10, 8), mat);
        s.position.set(c.x + Math.cos(a) * r * Math.cos(b) * 1.0, c.y + r * (0.15 + Math.sin(b) * 0.85), c.z - r * 0.15 + Math.sin(a) * r * Math.cos(b) * 0.95);
        if (s.position.z > c.z + r * 0.55 && s.position.y < c.y + r * 0.5) continue; // jangan tutupi wajah
        g.add(s);
      }
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    this.attachToHead(g);
    this.hair = g;
  }

  buildHat(item) {
    if (this.hat) { this.hat.parent?.remove(this.hat); this.hat = null; }
    if (!item || item.style === 'none') return;
    const { center: c, radius: r, top } = base.head;
    const mat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.8 });
    const g = new THREE.Group();
    const y = top - r * 0.15;
    if (item.style === 'cap') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 1.16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
      dome.position.set(c.x, y - r * 0.55, c.z);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, r * 0.06, 20, 1, false, -Math.PI / 2, Math.PI), mat);
      brim.position.set(c.x, y - r * 0.55, c.z + r * 0.75);
      g.add(dome, brim);
    } else if (item.style === 'sun') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.1, r * 2.1, r * 0.05, 32), mat);
      brim.position.set(c.x, y - r * 0.35, c.z);
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 1.15, r * 0.7, 24), mat);
      dome.position.set(c.x, y - r * 0.0, c.z);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.16, r * 1.16, r * 0.18, 24), new THREE.MeshStandardMaterial({ color: 0x8b5e3c }));
      band.position.set(c.x, y - r * 0.25, c.z);
      g.add(brim, dome, band);
    } else if (item.style === 'beanie') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 1.17, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mat);
      dome.position.set(c.x, y - r * 0.6, c.z);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.25, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
      pom.position.set(c.x, y + r * 0.55, c.z);
      g.add(dome, pom);
    } else if (item.style === 'party') {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, r * 1.4, 20), mat);
      cone.position.set(c.x, y + r * 0.55, c.z);
      g.add(cone);
    } else if (item.style === 'chef') {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, r * 0.5, 24), mat);
      band.position.set(c.x, y - r * 0.05, c.z);
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r * 1.2, 20, 14), mat);
      puff.position.set(c.x, y + r * 0.6, c.z);
      puff.scale.set(1, 0.7, 1);
      g.add(band, puff);
    }
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    this.attachToHead(g);
    this.hat = g;
  }

  /** Terapkan penampilan + baju dari profil. */
  apply(p) {
    this.profileId = p.id;
    const a = p.appearance ?? {};
    this.u.uSkin.value.set(a.skin ?? '#eac0a0');
    this.noseMaterial.color.set(a.skin ?? '#eac0a0');
    this.irisMat.color.set(a.eyeColor ?? '#3a2516');
    this.browMat.color.set(a.hairColor ?? '#3b2416');
    const key = `${a.hairStyle}|${a.hairColor}`;
    if (this._hairKey !== key) { this.buildHair(a.hairStyle ?? 'pendek', a.hairColor ?? '#3b2416'); this._hairKey = key; }
    this.setOutfit(p.outfit ?? {});
    const height = (a.bodyHeight ?? 1) * (a.height ?? 1);
    this.model.scale.setScalar(height);
    this.headScale = (a.bodyHead ?? 1) * (a.head ?? 1);
    this.build = a.build ?? 1;
    this.height = height;
  }

  setOutfit(outfit) {
    const t = clothById(outfit.atasan), b = clothById(outfit.bawahan), s = clothById(outfit.sepatu), h = clothById(outfit.topi);
    if (t) {
      this.u.uTop.value.set(t.color); this.u.uTop2.value.set(t.color2); this.u.uTopPattern.value = t.pattern;
      this.u.uSleeve.value = [0.2, 0.42, 0.74][t.sleeve];
      this.u.uDress.value = t.dress ? 1 : 0;
    }
    if (b) {
      this.u.uBottom.value.set(b.color); this.u.uBottom2.value.set(b.color2); this.u.uBottomPattern.value = b.pattern;
      this.u.uBottomLen.value = [0.55, 0.42, 0.085][b.length];
      this.u.uSkirt.value = b.skirt ? 1 : 0;
    }
    if (t?.dress) this.u.uBottomLen.value = 0.45;
    if (s) {
      this.u.uShoes.value.set(s.color);
      this.u.uShoeH.value = s.id === 'sandal' ? 0.025 : s.id === 'sepatu_bot' ? 0.32 : 0.085;
    }
    const hatKey = h?.id ?? 'none';
    if (this._hatKey !== hatKey) { this.buildHat(h); this._hatKey = hatKey; }
    if (this.hair) this.hair.visible = !(h && ['beanie', 'chef'].includes(h.style));
    this.outfit = { ...outfit };
  }

  play(name, { fade = 0.25, once = false, timeScale = 1 } = {}) {
    const next = this.actions[name] ?? this.actions.Idle_Loop;
    if (this.current === next && !once) { next.timeScale = timeScale; return; }
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = once;
    next.timeScale = timeScale;
    next.play();
    if (this.current) this.current.crossFadeTo(next, fade, false);
    this.current = next;
    this.currentName = name;
  }

  update(dt) {
    this.mixer.update(dt);
    // skala tulang setelah animasi (track skala sudah dibuang)
    const head = this.bones['DEF-head'];
    if (head) head.scale.setScalar(this.headScale);
    for (const n of ['DEF-spine.001', 'DEF-spine.002', 'DEF-spine.003']) {
      const b = this.bones[n];
      if (b) b.scale.set(this.build, 1, this.build);
    }
    // kedip
    this._blink = (this._blink ?? 2 + Math.random() * 3) - dt;
    const eyes = this.face.children.filter((o) => o.geometry?.type === 'SphereGeometry' && o.children.length);
    const closed = this._blink < 0.12;
    for (const e of eyes) e.scale.y = closed ? 0.1 : 1;
    if (this._blink < 0) this._blink = 2 + Math.random() * 4;
  }

  setSelected(on) {
    if (on && !this.ring) {
      this.ring = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.5, 40),
        new THREE.MeshBasicMaterial({ color: 0x7cf2c8, transparent: true, opacity: 0.85, depthWrite: false }),
      );
      this.ring.rotation.x = -Math.PI / 2;
      this.ring.position.y = 0.03;
      this.group.add(this.ring);
    }
    if (this.ring) this.ring.visible = on;
  }

  dispose() {
    this.group.parent?.remove(this.group);
    this.mixer.stopAllAction();
  }
}
