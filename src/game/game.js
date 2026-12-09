// Orkestrator: menyatukan grafis, kota, karakter, simulasi, ekonomi, misi, UI, dan simpanan.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Graphics } from '../engine/graphics.js';
import { audio } from '../engine/audio.js';
import { buildTown, updateTown, updateWalls, HOUSE } from '../world/town.js';
import { PROPS } from '../world/props.js';
import { loadCharacterBase, Character } from '../char/character.js';
import { Sim, Pet } from '../sim/sim.js';
import { ACTIONS, actionAllowed, chooseAutonomous } from '../sim/actions.js';
import { GameClock } from '../sim/clock.js';
import { mood } from '../sim/needs.js';
import * as Save from './save.js';
import { bandForAge, rulesFor } from './age.js';
import { recordAnswer, accuracy, START_LEVEL } from './adaptive.js';
import { payFor, newDay } from './economy.js';
import { FURNITURE, BIG_ITEMS, outfitMatch, PAJAMAS } from './catalog.js';
import { dailyMissions, progressMission, allDone, pickWeather, WEATHER } from './missions.js';
import { chaptersFor, currentChapter, chapterEvent, advanceChapter, newChapterState, pendingOutfitThemes } from './chapters.js';
import { gamesForBand } from '../minigames/math.js';
import { rng } from '../core/rng.js';
import { Hud } from '../ui/hud.js';
import { el, btn, openScreen, closeScreen, closeButton, toast, coinFly, screenOpen, closeAll } from '../ui/ui.js';
import { profileScreen, parentGate, settingsScreen, storyScreen, timeOverScreen } from '../ui/screens.js';
import { creatorPanel, shopScreen, bankScreen } from '../ui/panels.js';
import { runSession } from '../ui/minigame.js';
import { chapterIntroScreen, chapterDoneScreen } from '../ui/chapter.js';

const STUDIO = new THREE.Vector3(200, 0, 200);
const todayKey = () => new Date().toISOString().slice(0, 10);

const NPCS = [
  { id: 'sari', name: 'Bu Sari', birthYear: 1989, appearance: { skin: '#d9a57e', hairStyle: 'sanggul', hairColor: '#1b1210' }, outfit: { atasan: 'kaus_polka', bawahan: 'rok_kotak', sepatu: 'sandal' },
    route: [[12, 8.5], [8, 10.6], [-11, 19.2], [14, 9]], role: 'tetangga' },
  { id: 'budi', name: 'Pak Budi (bos)', birthYear: 1980, appearance: { skin: '#c18a63', hairStyle: 'cepak', hairColor: '#1b1210', build: 1.1 }, outfit: { atasan: 'jas_kerja', bawahan: 'celana_kantor', sepatu: 'pantofel' },
    route: [[13.5, 19.6], [10, 19.4], [20, 19.4]], role: 'bos' },
  { id: 'dimas', name: 'Dimas', birthYear: 2018, appearance: { skin: '#9c6644', hairStyle: 'keriting', hairColor: '#1b1210' }, outfit: { atasan: 'kaus_garis', bawahan: 'celana_pendek', sepatu: 'sneakers', topi: 'topi_baseball' },
    route: [[-20, -2.5], [-27, 1.8], [-22, 1.8], [-24, -4.5], [-18, 2]], role: 'teman' },
  { id: 'nenek', name: 'Nenek Ani', birthYear: 1957, appearance: { skin: '#eac0a0', hairStyle: 'sanggul', hairColor: '#8c8c8c', height: 0.96 }, outfit: { atasan: 'kebaya', bawahan: 'batik', sepatu: 'sandal' },
    route: [[18.5, 6.5], [16, 8], [21, 7.5]], role: 'nenek' },
  { id: 'kakek', name: 'Kakek Darto', birthYear: 1954, appearance: { skin: '#c18a63', hairStyle: 'cepak', hairColor: '#cfcfcf' }, outfit: { atasan: 'kemeja_kotak', bawahan: 'celana_kantor', sepatu: 'sandal' },
    route: [[17, 6], [-22, 2.6], [-28, 2.2], [19, 7]], role: 'kakek' },
];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.save = Save.load();
    this.sims = [];
    this.npcs = [];
    this.familySims = new Map();
    this.activeSim = null;
    this.activeProfile = null;
    this.follow = true;
    this.mode = 'menu'; // menu | play | creator | place
    this.t = 0;
    const params = new URLSearchParams(location.search);
    this.timeScale = Number(params.get('speed')) || 1; // untuk uji otomatis
    if (params.get('q')) this.save.settings.quality = params.get('q');
  }

  get kidMode() { return this.activeProfile ? bandForAge(this.activeProfile.age).id === 'kecil' : false; }

  async init(onProgress) {
    onProgress?.(0.05);
    this.gfx = new Graphics(this.canvas);
    this.gfx.setQuality(this.save.settings.quality);
    audio.voiceOn = this.save.settings.voice;
    audio.hapticsOn = this.save.settings.haptics;
    audio.setVolume(this.save.settings.volume);
    onProgress?.(0.15);
    this.town = buildTown(this.gfx.scene);
    this.gfx.nightLights = this.town.nightLights;
    onProgress?.(0.4);
    await loadCharacterBase((f) => onProgress?.(0.4 + f * 0.4));
    onProgress?.(0.85);
    this.buildStudio();
    for (const a of this.town.audioSpots) {
      if (a.obj) audio.addEmitter(a.kind, a.obj);
      else { const o = new THREE.Object3D(); o.position.copy(a.pos); this.gfx.scene.add(o); audio.addEmitter(a.kind, o); }
    }
    const fam = this.save.family;
    this.clock = new GameClock(this.save.settings.clock, fam.clockMinutes ?? 7 * 60);
    this.clock.day = fam.day ?? 1;
    this.clock.on((e) => { if (e === 'newDay') this.onNewDay(); });
    this.setupControls();
    this.setupInput();
    this.hud = new Hud(this);
    this.hud.show(false);
    this.spawnNpcs();
    this.applyFamilyItems();
    this.gfx.setWeather(fam.weather ?? 'cerah');
    this.raycaster = new THREE.Raycaster();
    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this.gfx.renderer.setAnimationLoop(() => this.frame());
    setInterval(() => this.persist(), 15000);
    window.addEventListener('beforeunload', () => this.persist());
    Object.assign(window, { game: this, renderer: this.gfx.renderer, scene: this.gfx.scene });
    onProgress?.(1);
    this.toProfiles();
  }

  // ---------- Simpan ----------
  persist() {
    if (!this.save) return;
    for (const [id, sim] of this.familySims) {
      const p = this.save.profiles.find((x) => x.id === id);
      if (p) p.needs = { ...sim.needs };
    }
    this.save.family.clockMinutes = this.clock?.minutes;
    this.save.family.day = this.clock?.day ?? this.save.family.day;
    Save.store(this.save);
  }

  createProfile(name, birthYear) {
    const p = Save.makeProfile({ name, birthYear });
    const fam = this.save.family;
    p.daily = { date: fam.day, missions: dailyMissions(bandForAge(p.age).id, fam.weather) };
    this.save.profiles.push(p);
    this.persist();
    return p;
  }

  deleteProfile(id) {
    this.save.profiles = this.save.profiles.filter((p) => p.id !== id);
    const sim = this.familySims.get(id);
    if (sim) { sim.character.dispose(); this.sims = this.sims.filter((s) => s !== sim); this.familySims.delete(id); }
    this.persist();
  }

  updateProfile(p) {
    const i = this.save.profiles.findIndex((x) => x.id === p.id);
    if (i >= 0) this.save.profiles[i] = p;
    if (this.activeProfile?.id === p.id) this.activeProfile = p;
  }

  profileById(id) { return this.save.profiles.find((p) => p.id === id); }

  // ---------- Studio pembuat karakter ----------
  buildStudio() {
    const g = new THREE.Group();
    g.position.copy(STUDIO);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.MeshStandardMaterial({ color: 0xe9e4dc, roughness: 0.6 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 48, 1, true, Math.PI * 0.5, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd8e6ea, roughness: 0.9, side: THREE.BackSide }));
    back.position.y = 3;
    const key = new THREE.SpotLight(0xfff2e0, 40, 14, 0.6, 0.6); key.position.set(2.5, 4, 3.5); key.target.position.set(0, 1, 0);
    const rim = new THREE.PointLight(0xbfd9ff, 8, 8); rim.position.set(-2, 3, -2);
    g.add(floor, back, key, key.target, rim);
    this.gfx.scene.add(g);
    this.studio = g;
  }

  // ---------- Kamera & input ----------
  setupControls() {
    const c = new OrbitControls(this.gfx.camera, this.canvas);
    c.enableDamping = true; c.dampingFactor = 0.08;
    c.minDistance = 3; c.maxDistance = 48;
    c.maxPolarAngle = 1.42; c.minPolarAngle = 0.25;
    c.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    c.screenSpacePanning = false;
    c.target.set(0, 1, 2);
    this.gfx.camera.position.set(10, 13, 20);
    c.addEventListener('start', () => { this._dragStart = this.gfx.camera.position.clone(); });
    this.controls = c;
    this.keys = new Set();
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      this.keys.add(e.key.toLowerCase());
      if (e.key === 'Escape') { if (this.mode === 'place') this.cancelPlacement(); else this.hud?.hidePie(); }
      if (e.key.toLowerCase() === 'r' && this.mode === 'place') this.placeRot = (this.placeRot + Math.PI / 2) % (Math.PI * 2);
      if (e.key === ' ' && this.mode === 'play') { this.follow = true; this.hud.followBtn.classList.add('on'); }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
  }

  setupInput() {
    let down = null;
    this.canvas.addEventListener('pointerdown', (e) => { audio.unlock(); down = { x: e.clientX, y: e.clientY, b: e.button }; });
    this.canvas.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (down.b === 2 && moved > 6) { this.follow = false; this.hud?.followBtn.classList.remove('on'); }
      if (moved < 6 && down.b === 0) this.onClick(e.clientX, e.clientY);
      down = null;
    });
    this.canvas.addEventListener('pointermove', (e) => { if (this.mode === 'place') this.updatePlacement(e.clientX, e.clientY); });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  pick(x, y) {
    const ndc = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.gfx.camera);
    const hits = this.raycaster.intersectObjects(this.gfx.scene.children, true);
    for (const h of hits) {
      let vis = true;
      for (let o = h.object; o; o = o.parent) if (!o.visible) { vis = false; break; }
      if (!vis || h.object.type === 'LineSegments' || h.object.material?.transparent && h.object.material.opacity < 0.5) continue;
      if (h.object === this.gfx.sky) continue;
      let o = h.object, interact = null;
      while (o && !interact) { interact = o.userData.interact ?? null; o = o.parent; }
      return { hit: h, interact };
    }
    return null;
  }

  onClick(x, y) {
    if (this.mode === 'place') { this.confirmPlacement(); return; }
    if (this.mode !== 'play' || screenOpen()) return;
    this.hud.hidePie();
    const res = this.pick(x, y);
    if (!res) return;
    const sim = this.activeSim;
    const band = bandForAge(this.activeProfile.age).id;
    const it = res.interact;
    if (it) {
      let opts = [];
      if (it.kind === 'sim') {
        const other = it.sim;
        if (other === sim) {
          opts = ['dansa', 'senam'].map((id) => ({ id, target: it }));
        } else {
          const ids = ['ngobrol', 'peluk', 'dansa_bareng'];
          if (other.npc?.role === 'nenek' || other.npc?.role === 'kakek') ids.push('dongeng_nenek');
          if (other.profile) ids.push('kendalikan');
          opts = ids.map((id) => ({ id, target: it }));
        }
      } else {
        opts = (it.actions ?? []).filter((id) => actionAllowed(id, band)).map((id) => ({ id, target: it }));
      }
      if (!opts.length) return;
      this.hud.showPie(x, y, `${it.icon ?? ''} ${it.name}`, opts.map((o) => ({
        icon: ACTIONS[o.id].icon, label: ACTIONS[o.id].label,
        onPick: () => {
          if (o.id === 'kendalikan') { this.switchTo(o.target.sim.profile.id); return; }
          if (ACTIONS[o.id].self) { sim.enqueue({ ...o.target, spot: [sim.pos.x, sim.pos.z], face: sim.yaw }, o.id); return; }
          sim.enqueue(o.target, o.id);
        },
      })));
      return;
    }
    // klik tanah → jalan
    const p = res.hit.point;
    if (this.town.nav.isFreeWorld(p.x, p.z)) { sim.walkTo(p.x, p.z); this.marker(p); }
  }

  marker(p) {
    if (!this.clickMark) {
      this.clickMark = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.25, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }));
      this.clickMark.rotation.x = -Math.PI / 2;
      this.gfx.scene.add(this.clickMark);
    }
    this.clickMark.position.set(p.x, 0.05, p.z);
    this.clickMark.scale.setScalar(1);
    this.clickMark.material.opacity = 0.9;
  }

  // ---------- Profil & pemain ----------
  toProfiles() {
    this.persist();
    closeAll();
    this.mode = 'menu';
    this.hud.show(false);
    profileScreen(this);
  }

  openSettings() { parentGate(() => settingsScreen(this)); }

  makeCharacter(data) {
    const c = new Character(data);
    this.gfx.scene.add(c.group);
    return c;
  }

  ensureFamilySims() {
    for (const p of this.save.profiles) {
      if (this.familySims.has(p.id)) continue;
      const c = this.makeCharacter(p);
      const sim = new Sim({ character: c, nav: this.town.nav, name: p.name, profile: p, needs: { ...p.needs } });
      sim.events = (type, d) => this.onSimEvent(type, d);
      const k = this.familySims.size;
      sim.setPosition(-3 + (k % 4) * 1.6, 2 + Math.floor(k / 4) * 1.4);
      this.familySims.set(p.id, sim);
      this.sims.push(sim);
    }
  }

  startPlaying(profileId) {
    this.ensureFamilySims();
    this.switchTo(profileId, { first: true });
  }

  switchTo(profileId, { first = false } = {}) {
    const p = this.profileById(profileId);
    if (!p) return;
    if (this.activeSim) { this.activeSim.isPlayer = false; this.activeSim.character.setSelected(false); }
    this.activeProfile = p;
    const sim = this.familySims.get(p.id);
    this.activeSim = sim;
    sim.isPlayer = true;
    sim.character.setSelected(true);
    this.ensureDaily(p);
    this.mode = 'play';
    this.hud.show(true);
    this.follow = true;
    this.hud.followBtn.classList.add('on');
    if (p.timeLog?.date !== todayKey()) p.timeLog = { date: todayKey(), minutes: 0 };
    this.sessionStart = performance.now();
    if (first) this.resetCamera(sim);
    if (!first) toast(`Sekarang main sebagai ${p.name}`, { speak: true });
    else {
      const w = WEATHER[this.save.family.weather] ?? WEATHER.cerah;
      const greet = `Halo ${p.name}! Hari ini ${w.label}.`;
      toast(`${w.icon} ${greet}`, { speak: greet, good: true });
    }
    this.checkTimeLimit();
    this.maybeStartChapter(p);
  }

  ensureDaily(p) {
    const fam = this.save.family;
    if (!p.daily || p.daily.date !== fam.day || !p.daily.missions?.length) {
      p.daily = { date: fam.day, missions: dailyMissions(bandForAge(p.age).id, fam.weather), rewarded: false };
    }
  }

  applyAppearance(p) {
    const sim = this.familySims.get(p.id);
    sim?.character.apply(p);
  }

  openCreator(profileId, { firstTime = false } = {}) {
    this.ensureFamilySims();
    const p = this.profileById(profileId);
    const sim = this.familySims.get(profileId);
    this.enterStudio(sim);
    creatorPanel(this, p, {
      mode: 'creator', firstTime,
      onClose: () => {
        this.exitStudio(sim);
        if (firstTime) this.startPlaying(profileId);
      },
    });
  }

  enterStudio(sim) {
    this.prevMode = this.mode;
    this.mode = 'creator';
    this.hud.show(false);
    sim.cancelAll();
    this.studioReturn = sim.pos.clone();
    sim.studio = true;
    sim.setPosition(STUDIO.x, STUDIO.z);
    sim.yaw = 0; sim.character.group.rotation.y = 0;
    sim.play('Idle_Loop');
    this.studioSim = sim;
    const h = sim.character.height;
    this.controls.target.set(STUDIO.x, 1.0 * h, STUDIO.z);
    this.gfx.camera.position.set(STUDIO.x - 0.6, 1.25 * h + 0.2, STUDIO.z + 3.4 * Math.max(0.7, h));
    this.controls.minDistance = 1.4;
  }

  exitStudio(sim) {
    sim.studio = false;
    sim.setPosition(this.studioReturn.x, this.studioReturn.z);
    this.resetCamera(sim);
    this.studioSim = null;
    this.controls.minDistance = 3;
    this.mode = this.prevMode === 'menu' ? 'menu' : 'play';
    if (this.mode === 'play') this.hud.show(true);
    this.persist();
  }

  resetCamera(sim) {
    const t = sim.pos;
    this.controls.target.set(t.x, 0.9, t.z);
    this.gfx.camera.position.set(t.x + 7, 9.5, t.z + 11);
  }

  // ---------- NPC ----------
  spawnNpcs() {
    const max = this.gfx.quality.maxNpc;
    NPCS.slice(0, Math.max(3, Math.min(NPCS.length, max))).forEach((d) => {
      const prof = Save.makeProfile({ name: d.name, birthYear: d.birthYear, appearance: d.appearance, outfit: d.outfit });
      const c = this.makeCharacter(prof);
      const sim = new Sim({ character: c, nav: this.town.nav, name: d.name, npc: { ...d, wait: 2 + rng() * 4, idx: 0 } });
      sim.interact.icon = d.role === 'nenek' ? '👵' : d.role === 'bos' ? '💼' : '🙂';
      sim.setPosition(d.route[0][0], d.route[0][1]);
      sim.events = (type, data) => this.onSimEvent(type, data);
      this.npcs.push(sim);
      this.sims.push(sim);
    });
  }

  updateNpc(sim, dt) {
    if (sim.state !== 'idle' || sim.heldBy) return;
    sim.npc.wait -= dt;
    if (sim.npc.wait > 0) return;
    const r = sim.npc.route;
    // bos di kantor saat siang; kakek ke taman saat sore
    let idx = (sim.npc.idx + 1) % r.length;
    const h = this.clock.hour;
    if (sim.npc.role === 'bos' && h >= 8 && h < 16 && rng() < 0.7) idx = 0;
    sim.npc.idx = idx;
    sim.npc.wait = 4 + rng() * 8;
    sim.walkTo(r[idx][0], r[idx][1]);
  }

  // ---------- Barang keluarga (perabot terpasang, hewan, kendaraan) ----------
  applyFamilyItems() {
    const fam = this.save.family;
    fam.furniture ??= [];
    fam.inventory ??= [];
    for (const f of fam.furniture) this.spawnFurniture(f);
    this.refreshBigItems();
  }

  refreshBigItems() {
    const fam = this.save.family;
    if (fam.ownedBig.includes('kucing') && !this.pet) {
      this.pet = new Pet(0xe0a060);
      this.pet.group.position.set(1, 0, 3);
      this.gfx.scene.add(this.pet.group);
    }
    const addOnce = (key, make) => { if (fam.ownedBig.includes(key) && !this[`_big_${key}`]) { this[`_big_${key}`] = make(); this.gfx.scene.add(this[`_big_${key}`]); } };
    addOnce('sepeda', () => { const b = PROPS.bike(); b.position.set(3.8, 0, 7.3); b.rotation.y = 0.4; return b; });
    addOnce('mobil_keluarga', () => { const c = PROPS.car(0x3d6b8f); c.position.set(-5.2, 0, 8.0); c.rotation.y = Math.PI / 2; this.town.nav.rect(-7.3, 7, -3.1, 9, 1, 0.1); return c; });
    addOnce('mobil_sport', () => { const c = PROPS.car(0xffb703); c.scale.set(1, 0.85, 1.05); c.position.set(5.8, 0, -11.5); c.rotation.y = Math.PI / 2; return c; });
    addOnce('kolam', () => {
      const g = new THREE.Group();
      const water = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, 2), new THREE.MeshPhysicalMaterial({ color: 0x4cc9f0, roughness: 0.05, transmission: 0.3, clearcoat: 1 }));
      water.position.set(5.5, 0.02, 8.1);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 2.4), new THREE.MeshStandardMaterial({ color: 0xf1ece2 }));
      rim.position.set(5.5, 0.0, 8.1);
      g.add(rim, water);
      this.town.nav.rect(3, 7, 8, 9.2, 1, 0.1);
      return g;
    });
  }

  spawnFurniture(f) {
    const def = FURNITURE.find((x) => x.id === f.id);
    if (!def) return null;
    const make = { sofa: () => PROPS.sofa(), lamp: () => PROPS.lamp(), plant: () => PROPS.plant(), bookshelf: () => PROPS.bookshelf(), toybox: () => PROPS.toybox(0x8ecae6), rug: () => PROPS.rug(1.2, def.color), desk: () => PROPS.desk(), piano: () => PROPS.piano(), aquarium: () => PROPS.aquarium() }[def.kind];
    const obj = make();
    obj.position.set(f.x, 0, f.z);
    obj.rotation.y = f.rot;
    this.town.house.add(obj);
    const [w, d] = [def.size[0] * 0.5, def.size[1] * 0.5];
    if (!def.walkable) {
      const c = Math.abs(Math.cos(f.rot)), s = Math.abs(Math.sin(f.rot));
      const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
      this.town.nav.rect(f.x - hw, f.z - hd, f.x + hw, f.z + hd, 1, 0.12);
    }
    const actions = { sofa: ['duduk'], bookshelf: ['baca', 'dongeng'], toybox: ['main_mainan'], piano: ['main_piano'], aquarium: ['lihat_ikan'], desk: ['belajar'] }[def.kind];
    if (actions) {
      const spot = [f.x + Math.sin(f.rot) * (d / 2 + 0.5), f.z + Math.cos(f.rot) * (d / 2 + 0.5)];
      const it = { name: def.name, icon: def.icon, kind: def.kind, actions, spot, face: f.rot + Math.PI, object: obj };
      if (def.kind === 'sofa') { it.sit = { x: f.x + Math.sin(f.rot) * 0.15, z: f.z + Math.cos(f.rot) * 0.15, rot: f.rot }; it.face = f.rot; }
      obj.traverse((o) => { o.userData.interact = it; });
      this.town.interactables.push(it);
    }
    if (def.kind === 'lamp') this.town.emissives.push({ material: obj.userData.glow, strength: 2 });
    return obj;
  }

  onPurchased(item, profile) {
    this.chapterEvent(profile, 'buy');
    if (item.size) {
      this.save.family.inventory.push(item.id);
      closeAll();
      this.startPlacement(item.id);
    }
    if (BIG_ITEMS.some((b) => b.id === item.id)) {
      this.refreshBigItems();
      if (item.id === 'kucing') toast('🐱 Kucing baru ikut pulang! Jangan lupa dielus ya.', { speak: true, good: true });
    }
    if (item.id === profile.celengan?.goalId) profile.celengan.goal = null;
    this.persist();
  }

  // ---------- Mode pasang perabot (grid dekorasi) ----------
  startPlacement(id) {
    const def = FURNITURE.find((x) => x.id === id);
    this.mode = 'place';
    this.placeDef = def;
    this.placeRot = 0;
    const make = { sofa: () => PROPS.sofa(), lamp: () => PROPS.lamp(), plant: () => PROPS.plant(), bookshelf: () => PROPS.bookshelf(), toybox: () => PROPS.toybox(0x8ecae6), rug: () => PROPS.rug(1.2, def.color), desk: () => PROPS.desk(), piano: () => PROPS.piano(), aquarium: () => PROPS.aquarium() }[def.kind];
    const ghost = make();
    ghost.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.6; o.userData.interact = null; } });
    this.ghost = ghost;
    this.gfx.scene.add(ghost);
    const foot = new THREE.Mesh(new THREE.PlaneGeometry(def.size[0] * 0.5, def.size[1] * 0.5), new THREE.MeshBasicMaterial({ color: 0x3ecf8e, transparent: true, opacity: 0.45, depthWrite: false }));
    foot.rotation.x = -Math.PI / 2; foot.position.y = 0.03;
    ghost.add(foot);
    this.ghostFoot = foot;
    this.save.settings.walls = 'rendah';
    this.controls.target.set(0, 0, 0);
    this.follow = false;
    toast(`Pasang ${def.name}: klik lantai rumah. Tombol R = putar, Esc = nanti saja`, { ms: 5000, speak: this.kidMode ? 'Klik lantai rumah untuk menaruhnya' : false });
  }

  updatePlacement(x, y) {
    const ndc = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.gfx.camera);
    const p = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return;
    p.x = Math.round(p.x * 2) / 2; p.z = Math.round(p.z * 2) / 2;
    this.ghost.position.set(p.x, 0, p.z);
    this.ghost.rotation.y = this.placeRot;
    this.placeOk = this.canPlace(p.x, p.z, this.placeRot);
    this.ghostFoot.material.color.setHex(this.placeOk ? 0x3ecf8e : 0xef6461);
  }

  /** Apakah perabot muat? (PDF: "Grid dekorasi rumah — apakah sofa muat di ruangan") */
  canPlace(x, z, rot) {
    const def = this.placeDef;
    const w = def.size[0] * 0.5, d = def.size[1] * 0.5;
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
    if (x - hw < HOUSE.x0 + 0.15 || x + hw > HOUSE.x1 - 0.15 || z - hd < HOUSE.z0 + 0.15 || z + hd > HOUSE.z1 - 0.15) return false;
    if (def.walkable) return true;
    const nav = this.town.nav;
    for (let xx = x - hw + 0.1; xx <= x + hw - 0.1; xx += 0.25)
      for (let zz = z - hd + 0.1; zz <= z + hd - 0.1; zz += 0.25)
        if (!nav.isFreeWorld(xx, zz)) return false;
    return true;
  }

  confirmPlacement() {
    if (!this.placeOk) { toast('Tidak muat di situ 🙂 coba tempat lain', { speak: this.kidMode }); audio.soft(); return; }
    const fam = this.save.family;
    const entry = { id: this.placeDef.id, x: this.ghost.position.x, z: this.ghost.position.z, rot: this.placeRot };
    fam.furniture.push(entry);
    fam.inventory.splice(fam.inventory.indexOf(this.placeDef.id), 1);
    this.spawnFurniture(entry);
    audio.happy();
    toast(`✨ ${this.placeDef.name} terpasang!`, { good: true });
    this.endPlacement();
    this.persist();
  }

  cancelPlacement() { toast('Perabot disimpan di gudang. Pasang nanti dari toko.', {}); this.endPlacement(); }

  endPlacement() {
    this.gfx.scene.remove(this.ghost);
    this.ghost = null;
    this.mode = 'play';
    this.save.settings.walls = 'potong';
    this.follow = true;
  }

  // ---------- Event simulasi ----------
  onSimEvent(type, d) {
    const { sim, def, id, target } = d;
    const isPlayer = sim === this.activeSim;
    if (type === 'special') {
      if (!isPlayer && !sim.profile) return;
      if (!isPlayer) { sim.endAction?.(false); return; }
      this.handleSpecial(def.special, sim, target, id);
      return;
    }
    if (type === 'start') {
      if (def.tv) this.town.tvScreens.forEach((s) => { s.material.emissive.setHex(0x6fa8dc); s.material.emissiveIntensity = 0.8; });
      if (isPlayer && id === 'tidur' && this.kidMode && outfitMatch(sim.profile.outfit, 'tidur') < 0.66) {
        sim.say('🙈');
        toast('Eh, masih pakai baju main! Pakai piyama dulu yuk 🌙', { speak: true });
      }
      if (id === 'elus' && this.pet) { this.pet.happy = 100; audio.purr(); }
      if (def.fx === 'steam') sim.say('🫧', def.duration);
      if (def.social) sim.say('💬', def.duration);
      return;
    }
    if (type === 'end') {
      if (def.tv) this.town.tvScreens.forEach((s) => { s.material.emissiveIntensity = 0; });
      if (!d.completed || !sim.profile) return;
      const p = sim.profile;
      if (isPlayer) {
        this.chapterEvent(p, `act:${id}`);
        if (target?.sim?.npc) this.chapterEvent(p, `act:${id}@${target.sim.npc.id}`);
      }
      if (def.mission) {
        if (id === 'tidur' && bandForAge(p.age).id === 'kecil' && outfitMatch(p.outfit, 'tidur') < 0.66) return;
        this.progress(p, def.mission, 1);
      }
      if (def.social && target?.sim?.npc) {
        p.friendship[target.sim.npc.id] = Math.min(100, (p.friendship[target.sim.npc.id] ?? 0) + 10);
        if (isPlayer) sim.say('😊');
      }
    }
  }

  handleSpecial(kind, sim, target, id) {
    const p = sim.profile;
    const band = bandForAge(p.age).id;
    if (kind === 'wardrobe') {
      const theme = p.daily?.missions?.find((m) => m.id === 'baju_tema' && !m.done)?.theme ?? (this.clock.moment.id === 'malam' || this.clock.moment.id === 'tidur' ? 'tidur' : null);
      this.mode = 'creator';
      this.hud.show(false);
      const cam = this.gfx.camera;
      const prevTarget = this.controls.target.clone(), prevPos = cam.position.clone();
      this.controls.target.set(sim.pos.x, 1.0 * sim.character.height, sim.pos.z);
      cam.position.set(sim.pos.x + Math.sin(sim.yaw + Math.PI) * 3.2, 1.6, sim.pos.z + Math.cos(sim.yaw + Math.PI) * 3.2);
      this.save.settings._wallsPrev = this.save.settings.walls;
      this.save.settings.walls = 'rendah';
      creatorPanel(this, p, {
        mode: 'wardrobe', theme,
        onClose: () => {
          this.mode = 'play'; this.hud.show(true);
          this.save.settings.walls = this.save.settings._wallsPrev ?? 'potong';
          this.controls.target.copy(prevTarget); cam.position.copy(prevPos);
          this.checkOutfitMission(p);
        },
      });
      return;
    }
    if (kind === 'creator') { this.openCreator(p.id); return; }
    if (kind === 'switch') return;
    if (kind === 'cook') {
      runSession({ title: 'Masak di dapur', bandId: band, games: ['koki'], count: band === 'kecil' ? 2 : 3, levelOf: (g) => p.skills[g].level,
        onAnswer: (g, ok) => this.onMathAnswer(p, g, ok),
        onDone: ({ aborted }) => { if (!aborted) { sim.needs.lapar = Math.min(100, sim.needs.lapar + 60); sim.say('😋'); this.progress(p, 'sarapan', 1); this.chapterEvent(p, 'cook'); audio.happy(); } } });
      return;
    }
    if (kind === 'study') { this.startWork(p, gamesForBand(band).map((g) => g.id), 'Belajar', { practice: true }); return; }
    if (kind === 'exercise') { this.exercise(sim); return; }
    if (kind === 'story') {
      const rabbit = target?.rabbitHole;
      if (rabbit) this.goAway(sim, target);
      storyScreen(this, { teller: target?.sim?.name ?? (rabbit ? 'Nenek' : 'Bunda'), onDone: () => { if (rabbit) this.comeBack(sim, target); sim.needs.senang = Math.min(100, sim.needs.senang + 30); sim.needs.sosial = Math.min(100, sim.needs.sosial + 30); this.progress(p, 'dongeng', 1); this.chapterEvent(p, 'story'); const who = target?.sim?.npc?.id ?? (target?.kind === 'grandparents' || id === 'kunjungi' ? 'nenek' : null); if (who) this.chapterEvent(p, `story@${who}`); } });
      return;
    }
    if (kind === 'shop') { this.goAway(sim, target); shopScreen(this, p); this.onScreenClosed(() => this.comeBack(sim, target)); return; }
    if (kind === 'bank') { this.goAway(sim, target); bankScreen(this, p); this.onScreenClosed(() => this.comeBack(sim, target)); return; }
    if (kind === 'work') { this.goAway(sim, target); this.workMenu(p, () => this.comeBack(sim, target)); return; }
  }

  /** Panggil fn saat semua layar sudah tertutup. */
  onScreenClosed(fn) {
    const iv = setInterval(() => { if (!screenOpen()) { clearInterval(iv); fn(); } }, 250);
  }

  goAway(sim, target) {
    sim.away = true;
    sim.character.group.visible = false;
    this.awayTarget = target;
  }

  comeBack(sim, target) {
    sim.away = false;
    sim.character.group.visible = true;
    if (target?.spot) sim.setPosition(target.spot[0], target.spot[1]);
    sim.state = 'idle';
    sim.action = null;
    sim.next();
  }

  workMenu(p, done) {
    const band = bandForAge(p.age).id;
    if (band === 'kecil') {
      this.startWork(p, ['hitung', 'pola', 'koinPas', 'koki'], 'Sekolah TK', { onEnd: done });
      return;
    }
    const jobs = [
      ['🧾', 'Kasir', ['kasir']], ['🧱', 'Tukang bangunan', ['bangunan']], ['🍳', 'Koki', ['koki']],
      ...(rulesFor(p.age).showDiscounts ? [['🏷️', 'Pegawai toko (diskon)', ['diskon']], ['🏦', 'Pegawai bank', ['bank']]] : [['🏫', 'Sekolah (campur)', ['kasir', 'bangunan', 'koki', 'hitung']]]),
    ];
    const card = el('div', { class: 'card modal', style: { width: 'min(640px,94vw)' } }, closeButton(),
      el('h2', {}, band === 'anak' ? '🏫 Sekolah & kerja' : '💼 Kantor'),
      el('p', { class: 'sub' }, `Jabatan: level ${p.career.level} · ${p.career.sessions} sesi · akurasi ${Math.round((p.career.correct / Math.max(1, p.career.answered ?? 1)) * 100) || 0}%`),
      el('div', { class: 'row' }, ...jobs.map(([ic, name, games]) => btn(`${ic} ${name}`, () => { closeScreen(); this.startWork(p, games, name, { onEnd: done }); }, { cls: 'btn big' }))),
      rulesFor(p.age).allowOvertime ? el('div', { class: 'row', style: { marginTop: '12px' } }, btn('⏰ Lembur (soal lebih sulit, bayaran ×1,5)', () => { closeScreen(); this.startWork(p, jobs.flatMap((j) => j[2]), 'Lembur', { overtime: true, onEnd: done }); }, { cls: 'btn warn' })) : '');
    openScreen(card, { onClose: () => { if (!this._workStarted) done(); this._workStarted = false; } });
  }

  startWork(p, games, title, { practice = false, overtime = false, onEnd = null } = {}) {
    this._workStarted = true;
    const band = bandForAge(p.age).id;
    const count = band === 'kecil' ? 3 : 5;
    let combo = 0, earned = 0;
    // Tes level awal (PDF F1): sesi pertama naik cepat bila benar, lalu semua mini game mulai dari level hasil tes.
    const placement = !p.placed && !practice;
    let place = START_LEVEL[band] ?? 1;
    if (placement) toast(band === 'kecil' ? '🌟 Main tebak-tebakan dulu ya!' : '📝 Tes level awal singkat: soal menyesuaikan kemampuanmu', { speak: true });
    runSession({
      title: placement ? `${title} · tes awal` : title, bandId: band, games, count,
      levelOf: (g) => (placement ? place : Math.min(10, p.skills[g].level + (overtime ? 2 : 0))),
      onAnswer: (g, ok) => {
        if (placement) place = Math.max(1, Math.min(10, place + (ok ? (band === 'kecil' ? 1 : 2) : -1)));
        combo = ok ? combo + 1 : 0;
        earned += this.onMathAnswer(p, g, ok, { combo, overtime, practice });
      },
      onDone: ({ correct, aborted }) => {
        const sim = this.familySims.get(p.id);
        if (placement && !aborted) {
          p.placed = true;
          for (const g of gamesForBand(band)) p.skills[g.id] = { ...p.skills[g.id], level: place, streak: 0, misses: 0 };
          if (band !== 'kecil') toast(`📈 Level awal kamu: ${place}`, { good: true });
        }
        if (!practice && !aborted) {
          p.career.sessions++;
          p.career.correct += correct;
          p.career.answered = (p.career.answered ?? 0) + count;
          if (band !== 'remaja' && band !== 'dewasa') this.progress(p, 'kerja', 1);
          if (p.career.sessions % 3 === 0 && p.career.correct / p.career.answered >= 0.7) {
            p.career.level++;
            toast(`🎊 Naik jabatan! Level ${p.career.level} — gaji naik`, { good: true, speak: band === 'kecil' ? 'Hore! Kamu dapat bintang emas!' : true });
            p.stars += 2;
          }
          this.chapterEvent(p, 'work');
          if (sim) { sim.needs.energi = Math.max(0, sim.needs.energi - 12); sim.needs.lapar = Math.max(0, sim.needs.lapar - 10); sim.needs.sosial = Math.min(100, sim.needs.sosial + 15); }
        }
        if (earned) toast(`🪙 +${earned} koin`, { good: true });
        this.persist();
        onEnd?.();
      },
    });
  }

  /** Catat jawaban: kesulitan adaptif + koin + misi. Mengembalikan koin yang didapat. */
  onMathAnswer(p, gameId, ok, { combo = 1, overtime = false, practice = false } = {}) {
    p.skills[gameId] = recordAnswer(p.skills[gameId], ok);
    const band = bandForAge(p.age).id;
    if (band === 'kecil') this.progress(p, 'hitung', 1);
    if (!ok) return 0;
    if (band === 'remaja' || band === 'dewasa') this.progress(p, 'kerja', 1);
    const pay = practice ? Math.max(1, Math.round(payFor(band, 'math') / 2)) : payFor(band, 'math', { combo, overtime, careerLevel: p.career.level });
    p.wallet = Math.round((p.wallet + pay) * 100) / 100;
    coinFly(Math.min(pay, 5));
    return pay;
  }

  checkOutfitMission(p) {
    const band = bandForAge(p.age).id;
    for (const theme of pendingOutfitThemes(p.chapter, band)) {
      if (outfitMatch(p.outfit, theme) >= 0.33) this.chapterEvent(p, `outfit:${theme}`);
    }
    const m = p.daily?.missions?.find((x) => x.id === 'baju_tema' && !x.done);
    if (!m) return;
    const score = outfitMatch(p.outfit, m.theme);
    if (score >= 0.66) {
      this.progress(p, 'baju_tema', 1);
    } else if (score > 0) {
      toast('Hampir cocok! Coba ganti satu lagi 👕', { speak: this.kidMode });
    }
  }

  progress(p, missionId, amount) {
    this.ensureDaily(p);
    const { missions, completed } = progressMission(p.daily.missions, missionId, amount);
    p.daily.missions = missions;
    const band = bandForAge(p.age).id;
    for (const m of completed) {
      const pay = m.id === 'baju_tema' ? payFor(band, 'outfitMatch') : Math.max(1, Math.round(payFor(band, 'daily') / 3));
      p.wallet += pay; p.stars += 1;
      audio.happy();
      toast(`${m.icon} Misi selesai: ${m.label} (+${pay} 🪙 +1 ⭐)`, { good: true, speak: band === 'kecil' ? `Hore! ${m.speak.split('.')[0]} selesai!` : false });
      coinFly(pay);
    }
    if (completed.length && allDone(p.daily.missions) && !p.daily.rewarded) {
      p.daily.rewarded = true;
      const bonus = payFor(band, 'daily');
      p.wallet += bonus; p.stars += 3;
      toast(`🏆 Semua misi hari ini selesai! Bonus +${bonus} 🪙 +3 ⭐`, { good: true, speak: 'Hebat! Semua misi hari ini selesai!', ms: 4000 });
    }
    this.persist();
  }

  // ---------- Bab cerita ----------
  maybeStartChapter(p) {
    p.chapter ??= newChapterState();
    const band = bandForAge(p.age).id;
    const ch = currentChapter(p.chapter, band);
    if (!ch || p.chapter.started) return;
    const number = chaptersFor(band).indexOf(ch) + 1;
    const open = () => {
      if (screenOpen() || this.mode !== 'play' || this.activeProfile !== p) { setTimeout(open, 1500); return; }
      chapterIntroScreen(this, ch, number, {
        onStart: () => {
          p.chapter = { ...p.chapter, started: true };
          for (const id of ch.gift ?? []) if (!p.owned.includes(id)) p.owned.push(id);
          if (ch.gift?.length) toast('🎁 Hadiah baru ada di lemari!', { good: true });
          this.persist();
        },
      });
    };
    setTimeout(open, 1200);
  }

  chapterEvent(p, ev) {
    if (!p?.chapter) return;
    const band = bandForAge(p.age).id;
    const { state, stepDone, chapterDone } = chapterEvent(p.chapter, band, ev);
    if (!stepDone) return;
    p.chapter = state;
    audio.coin();
    toast(`${stepDone.icon} ${stepDone.label} ✔`, { good: true, speak: band === 'kecil' ? `Hore! ${stepDone.label}!` : false });
    if (chapterDone) {
      const list = chaptersFor(band);
      const number = list.indexOf(chapterDone) + 1;
      const reward = chapterDone.reward;
      p.wallet += reward.coins; p.stars += reward.stars;
      p.chapter = advanceChapter(p.chapter);
      const next = currentChapter(p.chapter, band);
      const show = () => {
        if (screenOpen()) { this.onScreenClosed(show); return; }
        chapterDoneScreen(this, chapterDone, number, { reward, next, onNext: () => this.maybeStartChapter(p) });
      };
      setTimeout(show, 600);
    }
    this.persist();
  }

  guideChapterStep(st) {
    if (!st.guide) return;
    let pos = null;
    if (st.guide.startsWith('npc:')) {
      const npc = this.npcs.find((n) => n.npc?.id === st.guide.slice(4));
      if (npc) pos = { x: npc.pos.x, z: npc.pos.z };
      else if (st.guide === 'npc:nenek') pos = { x: 18.5, z: 4.8 };
    } else {
      const it = this.town.interactables.find((x) => x.kind === st.guide);
      if (it) pos = { x: it.spot[0], z: it.spot[1] };
    }
    if (!pos) return;
    this.follow = false;
    this.hud.followBtn.classList.remove('on');
    this.controls.target.set(pos.x, 0.8, pos.z);
    this.marker(pos);
  }

  guideMission(m) {
    const where = { mandi: 'shower', sarapan: 'table', baju_tema: 'wardrobe', hitung: 'work', kerja: 'work', taman: 'swing', tidur: 'bed', ngobrol: null, dongeng: 'bookshelf' }[m.id];
    const it = this.town.interactables.find((x) => x.kind === where);
    if (it) {
      const s = it.spot;
      this.follow = false;
      this.controls.target.set(s[0], 0.8, s[1]);
      this.marker({ x: s[0], z: s[1] });
    }
  }

  exercise(sim) {
    const p = sim.profile;
    const moves = [['🙌', 'Angkat tangan!', 'Hands up!'], ['🦘', 'Lompat!', 'Jump!'], ['👏', 'Tepuk tangan!', 'Clap!'], ['🦩', 'Berdiri satu kaki!', 'Stand on one leg!'], ['👃', 'Pegang hidung!', 'Touch your nose!']];
    let i = 0, score = 0;
    sim.play('Dance_Loop');
    const card = el('div', { class: 'card modal mg' });
    const step = () => {
      if (i >= 6) {
        card.innerHTML = '';
        p.senamCount = (p.senamCount ?? 0) + 1;
        this.progress(p, 'gerak', 1);
        this.chapterEvent(p, 'senam');
        const pay = payFor(bandForAge(p.age).id, 'move');
        p.wallet += pay;
        sim.needs.senang = Math.min(100, sim.needs.senang + 25);
        sim.needs.energi = Math.max(0, sim.needs.energi - 10);
        card.append(el('div', { style: { fontSize: '80px' } }, '🤸'), el('h2', {}, `Senam selesai! +${pay} 🪙`), el('p', { class: 'sub' }, `Sesi senam: ${p.senamCount}. ${p.senamCount >= 3 ? 'Baju olahraga terbuka di toko!' : `Baju olahraga terbuka setelah 3 sesi.`}`), btn('Lanjut ▶', () => closeScreen(), { cls: 'btn big' }));
        audio.happy();
        this.persist();
        return;
      }
      const target = moves[Math.floor(rng() * moves.length)];
      card.innerHTML = '';
      card.append(closeButton(), el('div', { class: 'hint' }, '🤸 Senam pagi — ikuti gerakannya lalu tekan gambarnya'),
        el('div', { style: { fontSize: '100px' } }, target[0]), el('h2', {}, `${target[1]}  ·  ${target[2]}`),
        el('div', { class: 'choices' }, ...rng.shuffle([target, ...rng.shuffle(moves.filter((m) => m !== target)).slice(0, 2)]).map((m) => {
          const b = el('button', { class: 'choice' }, m[0]);
          b.addEventListener('click', () => { if (m === target) { score++; audio.coin(); i++; setTimeout(step, 400); } else { b.classList.add('wrong'); audio.soft(); } });
          return b;
        })));
      audio.speak(`${target[1]} ${target[2]}`);
    };
    step();
    openScreen(card, { onClose: () => sim.play('Idle_Loop') });
  }

  // ---------- Hari & waktu ----------
  onNewDay() {
    const fam = this.save.family;
    fam.day = this.clock.day;
    fam.weather = pickWeather(rng);
    this.gfx.setWeather(fam.weather);
    audio.setRain(fam.weather === 'hujan');
    const r = newDay(fam, this.save.profiles, BIG_ITEMS);
    this.save.family = { ...fam, ...r.family };
    r.profiles.forEach((p) => { const orig = this.profileById(p.id); if (orig) orig.wallet = p.wallet; });
    for (const p of this.save.profiles) this.ensureDaily(p);
    const w = WEATHER[fam.weather];
    toast(`🌅 Hari ${fam.day} — ${w.icon} ${w.label}`, { good: true, speak: `Selamat pagi! Hari ini ${w.label}.` });
    this.persist();
  }

  checkTimeLimit() {
    const p = this.activeProfile;
    if (!p || !p.dailyLimit) return false;
    if ((p.timeLog?.minutes ?? 0) >= p.dailyLimit && this.mode === 'play' && !this._timeOverShown) {
      this._timeOverShown = true;
      closeAll();
      this.activeSim.say('😴', 10);
      this.activeSim.play('Idle_Loop', 0.4);
      timeOverScreen(this, p);
      return true;
    }
    return false;
  }

  outfitReactions(dt) {
    const sim = this.activeSim, p = this.activeProfile;
    this._react = (this._react ?? 6) - dt;
    if (this._react > 0 || sim.state !== 'idle' && sim.state !== 'walking') return;
    this._react = 9;
    const inside = sim.pos.x > HOUSE.x0 && sim.pos.x < HOUSE.x1 && sim.pos.z > HOUSE.z0 && sim.pos.z < HOUSE.z1;
    if (inside) return;
    const w = this.save.family.weather;
    const day = this.clock.hour > 7 && this.clock.hour < 18;
    if (w === 'hujan' && outfitMatch(p.outfit, 'hujan') < 0.34) { sim.say('💦'); sim.character.setExpression('kaget'); setTimeout(() => sim.character.setExpression('senang'), 1500); }
    else if (w === 'dingin' && outfitMatch(p.outfit, 'dingin') < 0.34) { sim.say('🥶'); sim.character.setExpression('takut'); setTimeout(() => sim.character.setExpression('senang'), 1500); }
    else if (day && outfitMatch(p.outfit, 'tidur') > 0.6) { sim.say('🙈'); for (const n of this.npcs) if (n.pos.distanceTo(sim.pos) < 10) n.say('😂'); }
  }

  photo() {
    this.hud.show(false);
    this.gfx.render();
    const url = this.gfx.renderer.domElement.toDataURL('image/png');
    this.hud.show(true);
    const a = el('a', { href: url, download: `kota-kecilku-${Date.now()}.png` });
    document.body.append(a); a.click(); a.remove();
    audio.tone([1200, 600], { dur: 0.08, gap: 0.05 });
    toast('📷 Foto tersimpan', { good: true });
  }

  // ---------- Loop ----------
  frame() {
    this.timer.update();
    const dt = Math.min(Math.max(this.timer.getDelta(), 0), 0.1) * this.timeScale;
    this.t += dt;
    const paused = screenOpen() && this.mode !== 'creator';
    if (!paused) this.clock.update(dt);
    const night = this.clock.isNight;

    for (const s of this.sims) {
      if (s.studio) { s.character.update(dt); continue; }
      if (paused && s === this.activeSim) { s.character.update(dt); continue; }
      s.update(dt, { night, gentle: s.profile ? bandForAge(s.profile.age).id === 'kecil' : true });
      if (s.npc) this.updateNpc(s, dt);
      else if (s.profile && s !== this.activeSim && s.state === 'idle' && s.idleTime > 4 && this.mode !== 'menu') {
        const best = chooseAutonomous(s.needs, this.town.interactables, s.pos, bandForAge(s.profile.age).id);
        if (best) s.enqueue(best.it, best.id); else { s.idleTime = 0; const r = this.town.spots.spawn; s.walkTo(r[0] + (rng() - 0.5) * 6, r[1] + (rng() - 0.5) * 3); }
      }
    }
    if (this.mode === 'play' && this.activeSim && !paused) {
      const s = this.activeSim;
      if (s.state === 'idle' && s.idleTime > 30) {
        const best = chooseAutonomous(s.needs, this.town.interactables, s.pos, bandForAge(this.activeProfile.age).id);
        if (best && mood(s.needs).score < 60) s.enqueue(best.it, best.id);
        s.idleTime = 0;
      }
      if (s.needs.energi < 12 && s.state === 'idle') s.say('🥱');
      else if (s.needs.lapar < 15 && s.state === 'idle') s.say('🍽️');
      this.outfitReactions(dt);
      // waktu main
      const p = this.activeProfile;
      p.timeLog.minutes = (p.timeLog.minutes ?? 0) + dt / 60;
      if (Math.floor(this.t) % 5 === 0) this.checkTimeLimit();
    }
    if (this.pet && this.activeSim) this.pet.update(dt, this.activeSim.pos);

    // kamera
    const c = this.controls;
    if (this.mode === 'play' && this.follow && this.activeSim && !this.activeSim.away) {
      const t = this.activeSim.pos;
      const goal = new THREE.Vector3(t.x, 0.9 * this.activeSim.character.height, t.z);
      const delta = goal.sub(c.target).multiplyScalar(Math.min(1, dt * 3));
      c.target.add(delta); this.gfx.camera.position.add(delta);
    }
    if (this.mode === 'play' || this.mode === 'place') {
      const pan = new THREE.Vector3();
      const fwd = new THREE.Vector3(); this.gfx.camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      if (this.keys.has('w') || this.keys.has('arrowup')) pan.add(fwd);
      if (this.keys.has('s') || this.keys.has('arrowdown')) pan.sub(fwd);
      if (this.keys.has('d') || this.keys.has('arrowright')) pan.add(right);
      if (this.keys.has('a') || this.keys.has('arrowleft')) pan.sub(right);
      if (pan.lengthSq() > 0) { pan.normalize().multiplyScalar(dt * 14); c.target.add(pan); this.gfx.camera.position.add(pan); this.follow = false; this.hud.followBtn.classList.remove('on'); }
      const rot = (this.keys.has('q') ? 1 : 0) - (this.keys.has('e') ? 1 : 0);
      if (rot) { const off = this.gfx.camera.position.clone().sub(c.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), rot * dt * 1.5); this.gfx.camera.position.copy(c.target).add(off); }
    }
    c.update();
    if (this.clickMark) { this.clickMark.material.opacity *= 0.95; this.clickMark.scale.multiplyScalar(1 + dt * 1.5); }

    // dunia
    const focus = this.studioSim ? STUDIO : (this.activeSim?.pos ?? new THREE.Vector3());
    this.gfx.updateSun(this.clock.hour, focus);
    this.gfx.update(dt, focus);
    const blockers = this.sims.filter((s) => !s.away).map((s) => s.pos);
    updateTown(this.town, dt, this.t, { night: this.gfx.dayAmount < 0.5, blockers });
    const simInside = this.activeSim ? (this.activeSim.pos.x > HOUSE.x0 && this.activeSim.pos.x < HOUSE.x1 && this.activeSim.pos.z > HOUSE.z0 && this.activeSim.pos.z < HOUSE.z1) : false;
    updateWalls(this.town, this.gfx.camera, this.mode === 'menu' ? 'penuh' : this.save.settings.walls, simInside || this.mode === 'place');
    audio.setListener(this.gfx.camera);
    audio.update(dt, this.gfx.dayAmount < 0.4);
    if (this.mode === 'play') this.hud.update(dt);
    this.gfx.render();
    window.frames2 = (window.frames2 ?? 0) + 1;
  }
}
