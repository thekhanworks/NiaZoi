// Renderer semi-realistis: PBR + langit fisik dengan awan, IBL dari langit, bayangan lembut,
// GTAO, bloom, SMAA, dan setelan kualitas Rendah/Sedang/Tinggi (PDF: tabel setelan).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sky } from 'three/addons/objects/Sky.js';

export const QUALITY = {
  rendah: { label: 'Rendah', scale: 0.7, shadow: 1024, ao: false, bloom: false, smaa: false, maxNpc: 4 },
  sedang: { label: 'Sedang', scale: 0.85, shadow: 2048, ao: true, bloom: true, smaa: true, maxNpc: 8 },
  tinggi: { label: 'Tinggi', scale: 1.0, shadow: 4096, ao: true, bloom: true, smaa: true, maxNpc: 12 },
};

export class Graphics {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 600);
    this.camera.position.set(12, 14, 20);

    // Langit fisik + matahari + bulan
    this.sky = new Sky();
    this.sky.scale.setScalar(450);
    const u = this.sky.material.uniforms;
    u.turbidity.value = 3.5; u.rayleigh.value = 1.4; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82;
    u.cloudCoverage.value = 0.35; u.cloudDensity.value = 0.45;
    this.scene.add(this.sky);

    this.sun = new THREE.DirectionalLight(0xfff1dc, 3);
    this.sun.castShadow = true;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    const sc = this.sun.shadow.camera;
    sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120;
    this.scene.add(this.sun, this.sun.target);

    this.hemi = new THREE.HemisphereLight(0xcfe4ff, 0x5a4a35, 0.35);
    this.scene.add(this.hemi);

    this.scene.fog = new THREE.FogExp2(0xbfd3e6, 0.006);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envScene = new THREE.Scene();
    this.envSky = new Sky();
    this.envSky.scale.setScalar(100);
    this.envScene.add(this.envSky);
    this.envRT = null;
    this.lastEnvKey = '';

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.gtao = new GTAOPass(this.scene, this.camera, 512, 512);
    this.gtao.blendIntensity = 0.9;
    this.gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
    this.composer.addPass(this.gtao);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.18, 0.4, 2.2);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.smaa = new SMAAPass();
    this.composer.addPass(this.smaa);

    this.tune = { exposureDay: 0.55, exposureNight: 0.7, envDay: 0.32, envNight: 0.08 };
    this.weather = 'cerah';
    this.rain = this.makeRain();
    this.scene.add(this.rain);
    this.wetness = 0;
    this.nightLights = [];
    this.setQuality('sedang');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  setQuality(id) {
    this.qualityId = QUALITY[id] ? id : 'sedang';
    const q = QUALITY[this.qualityId];
    this.quality = q;
    this.sun.shadow.mapSize.set(q.shadow, q.shadow);
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    this.gtao.enabled = q.ao;
    this.bloom.enabled = q.bloom;
    this.smaa.enabled = q.smaa;
    this.resize();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.quality.scale;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Posisi matahari dari jam (0..24). */
  updateSun(hour, focus) {
    const dayT = (hour - 6) / 12; // 0 = terbit, 1 = terbenam
    const elev = Math.sin(Math.PI * dayT) * 62; // derajat
    const azim = 100 + dayT * 160;
    const phi = THREE.MathUtils.degToRad(90 - elev), theta = THREE.MathUtils.degToRad(azim);
    const dir = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);
    this.sky.material.uniforms.sunPosition.value.copy(dir);
    const isDay = elev > -4;
    const dayAmt = THREE.MathUtils.smoothstep(elev, -6, 12);
    const goldenAmt = 1 - THREE.MathUtils.smoothstep(elev, 4, 25);

    const lightDir = isDay ? dir.clone() : new THREE.Vector3(-0.3, 0.8, 0.4).normalize(); // bulan
    this.sun.position.copy(focus).addScaledVector(lightDir, 60);
    this.sun.target.position.copy(focus);
    const cloudy = this.weather === 'hujan' ? 0.35 : this.weather === 'dingin' ? 0.75 : 1;
    this.sun.intensity = isDay ? (0.25 + 2.9 * dayAmt) * cloudy : 0.22;
    this.sun.color.setHSL(isDay ? 0.09 - goldenAmt * 0.04 : 0.6, isDay ? 0.4 + goldenAmt * 0.5 : 0.35, isDay ? 0.85 - goldenAmt * 0.15 : 0.75);
    this.hemi.intensity = 0.08 + dayAmt * 0.2;
    this.hemi.color.setHSL(0.58, 0.5, 0.35 + dayAmt * 0.45);
    this.renderer.toneMappingExposure = (this.tune.exposureNight + dayAmt * (this.tune.exposureDay - this.tune.exposureNight)) * (this.weather === 'hujan' ? 1.15 : 1);

    const fogDay = new THREE.Color(this.weather === 'hujan' ? 0x8d98a3 : 0xbfd3e6);
    const fogNight = new THREE.Color(0x0d1422);
    const fogGold = new THREE.Color(0xe3b48a);
    const fc = fogNight.clone().lerp(fogDay, dayAmt).lerp(fogGold, goldenAmt * dayAmt * 0.5);
    this.scene.fog.color.copy(fc);
    this.scene.fog.density = this.weather === 'hujan' ? 0.018 : 0.006;

    const u = this.sky.material.uniforms;
    u.cloudCoverage.value = this.weather === 'hujan' ? 0.85 : this.weather === 'dingin' ? 0.6 : 0.35;
    u.rayleigh.value = this.weather === 'hujan' ? 3.5 : 1.4;

    for (const l of this.nightLights) l.visible = dayAmt < 0.55;
    this.dayAmount = dayAmt;
    this.bloom.enabled = this.quality.bloom && dayAmt < 0.25; // bloom hanya malam (lampu), siang langit HDR terlalu terang
    this.updateEnvironment(dir, dayAmt);
  }

  /** IBL dari langit: dibuat ulang saat matahari bergeser cukup jauh. */
  updateEnvironment(dir, dayAmt) {
    const q = (v) => Math.round(v * 12) / 12; // dibuat ulang hanya tiap ~5° gerak matahari
    const key = `${q(dir.x)},${q(dir.y)},${q(dir.z)},${this.weather}`;
    if (key === this.lastEnvKey) return;
    this.lastEnvKey = key;
    const su = this.envSky.material.uniforms, mu = this.sky.material.uniforms;
    for (const k of Object.keys(mu)) {
      if (su[k] && k !== 'sunPosition') su[k].value = mu[k].value;
    }
    su.sunPosition.value.copy(dir);
    su.showSunDisc.value = 0;
    if (this.envRT) this.envRT.dispose();
    this.envRT = this.pmrem.fromScene(this.envScene, 0, 0.1, 200);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = this.tune.envNight + dayAmt * (this.tune.envDay - this.tune.envNight);
  }

  makeRain() {
    const n = 5000;
    const pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const x = (Math.random() - 0.5) * 60, y = Math.random() * 30, z = (Math.random() - 0.5) * 60;
      pos.set([x, y, z, x + 0.03, y - 0.5, z + 0.02], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.LineBasicMaterial({ color: 0xaabbcc, transparent: true, opacity: 0.35, depthWrite: false });
    const lines = new THREE.LineSegments(g, m);
    lines.frustumCulled = false;
    lines.visible = false;
    return lines;
  }

  setWeather(w) {
    this.weather = w;
    this.rain.visible = w === 'hujan';
    this.lastEnvKey = '';
  }

  update(dt, focus) {
    this.sky.material.uniforms.time.value += dt;
    if (this.rain.visible) {
      const p = this.rain.geometry.attributes.position;
      const a = p.array;
      for (let i = 0; i < a.length; i += 6) {
        a[i + 1] -= dt * 18; a[i + 4] -= dt * 18;
        if (a[i + 4] < 0) { a[i + 1] += 30; a[i + 4] += 30; }
      }
      p.needsUpdate = true;
      this.rain.position.set(focus.x, 0, focus.z);
    }
    const targetWet = this.weather === 'hujan' ? 1 : 0;
    this.wetness += (targetWet - this.wetness) * Math.min(1, dt * 0.3);
  }

  render() {
    if (this.quality.ao || this.quality.bloom || this.quality.smaa) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }
}
