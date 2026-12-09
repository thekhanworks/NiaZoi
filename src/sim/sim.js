// Agen sim: berjalan dengan A*, antrean aksi, pose duduk/berbaring/ayunan, efek kebutuhan.
import * as THREE from 'three';
import { ACTIONS } from './actions.js';
import { applyEffects, decayNeeds } from './needs.js';
import { audio } from '../engine/audio.js';

const tmp = new THREE.Vector3();

export class Sim {
  constructor({ character, nav, name, profile = null, npc = null, needs = null }) {
    this.character = character;
    this.nav = nav;
    this.name = name;
    this.profile = profile; // profil keluarga (dapat dikendalikan)
    this.npc = npc; // data NPC (rutinitas)
    this.needs = needs ?? profile?.needs ?? { lapar: 80, energi: 80, bersih: 80, senang: 80, sosial: 80 };
    this.queue = [];
    this.path = null;
    this.state = 'idle';
    this.action = null;
    this.idleTime = 0;
    this.yaw = 0;
    this.away = false;
    this.bubble = null;
    this.events = null; // callback (type, data) dipasang oleh game
    this.interact = { name, icon: '🙂', kind: 'sim', sim: this, actions: [] };
    character.group.traverse((o) => { o.userData.interact = this.interact; });
  }

  get pos() { return this.character.group.position; }

  setPosition(x, z) { this.pos.set(x, 0, z); }

  /** Antrekan aksi. target: interactable atau sim lain. */
  enqueue(target, actionId, { front = false, replace = false } = {}) {
    if (replace) this.cancelAll();
    const job = { target, actionId };
    if (front) this.queue.unshift(job); else this.queue.push(job);
    if (this.queue.length > 5) this.queue.length = 5;
    if (this.state === 'idle') this.next();
  }

  walkTo(x, z, { replace = true } = {}) {
    if (replace) this.cancelAll();
    this.queue.push({ move: [x, z] });
    if (this.state === 'idle') this.next();
  }

  cancelAll() {
    this.queue.length = 0;
    if (this.action) this.endAction(false);
    this.path = null;
    this.state = 'idle';
  }

  cancelJob(i) {
    if (i === -1) { if (this.action) this.endAction(false); this.state = 'idle'; this.next(); return; }
    this.queue.splice(i, 1);
  }

  next() {
    const job = this.queue.shift();
    if (!job) { this.state = 'idle'; this.play('Idle_Loop'); return; }
    this.job = job;
    let dest;
    if (job.move) dest = job.move;
    else if (job.target?.kind === 'sim') {
      const other = job.target.sim;
      const dir = tmp.copy(this.pos).sub(other.pos).setY(0);
      if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
      dir.normalize().multiplyScalar(1.1);
      dest = [other.pos.x + dir.x, other.pos.z + dir.z];
      other.holdFor?.(this, 2.5);
    } else if (job.target?.kind === 'pet') {
      const p = job.target.pet.group.position;
      dest = [p.x + 0.6, p.z + 0.6];
    } else dest = job.target.spot;
    const path = this.nav.findPath(this.pos.x, this.pos.z, dest[0], dest[1]);
    if (!path) { this.say('🤔'); this.state = 'idle'; this.next(); return; }
    this.path = path.slice(1);
    this.finalDest = dest;
    const far = Math.hypot(dest[0] - this.pos.x, dest[1] - this.pos.z) > 14;
    this.speed = (far ? 3.0 : 1.45) * Math.max(0.75, this.character.height);
    this.play(far ? 'Jog_Fwd_Loop' : 'Walk_Loop', far ? 1.0 : 1.0);
    this.state = 'walking';
  }

  play(name, timeScale = 1) { this.character.play(name, { timeScale }); }

  say(emoji, seconds = 2.5) { this.bubble = { emoji, t: seconds }; }

  holdFor(other, seconds) { this.heldBy = { other, t: seconds }; }

  startAction() {
    const job = this.job;
    if (!job || job.move) { this.state = 'idle'; this.next(); return; }
    const def = ACTIONS[job.actionId];
    if (!def) { this.next(); return; }
    const t = job.target;
    // hadap target
    if (t.kind === 'sim') this.faceTo(t.sim.pos.x, t.sim.pos.z);
    else if (t.kind === 'pet') this.faceTo(t.pet.group.position.x, t.pet.group.position.z);
    else if (t.face !== undefined) this.yaw = t.face;
    this.character.group.rotation.y = this.yaw;
    this.action = { def, id: job.actionId, target: t, t: 0, duration: def.duration };
    this.state = 'acting';
    if (def.special) {
      this.events?.('special', { sim: this, def, id: job.actionId, target: t });
      if (def.duration <= 1) { this.endAction(true); return; }
    }
    this.applyPose(def, t);
    if (def.anim) this.play(def.anim, def.animSpeed ?? 1);
    if (def.expression) this.character.setExpression(def.expression);
    if (def.social && t.kind === 'sim') {
      const o = t.sim;
      o.cancelAll?.();
      o.faceTo(this.pos.x, this.pos.z);
      o.character.group.rotation.y = o.yaw;
      o.play(def.anim);
      o.state = 'social';
      o.socialWith = this;
      o.socialT = def.duration;
      o.socialDef = def;
    }
    this.events?.('start', { sim: this, def, id: job.actionId, target: t });
  }

  applyPose(def, t) {
    const pose = this.character.pose;
    pose.position.set(0, 0, 0); pose.rotation.set(0, 0, 0);
    if (def.pose === 'sit' && t.sit) {
      this.pos.set(t.sit.x, 0, t.sit.z);
      this.yaw = t.sit.rot; this.character.group.rotation.y = this.yaw;
      pose.position.set(0, 0.45 * (1 - this.character.height), -0.12);
    } else if (def.pose === 'lie' && t.lie) {
      this.pos.set(t.lie.x, 0, t.lie.z);
      this.yaw = 0; this.character.group.rotation.y = 0;
      pose.rotation.x = -Math.PI / 2;
      pose.position.set(0, t.lie.y + 0.1, 0); // posisi = ujung kaki kasur, kepala ke bantal (-z)
    } else if (def.pose === 'swing' && t.seat) {
      this.swingSeat = t.seat;
    } else if (def.pose === 'floor') {
      pose.position.y = -0.42 * this.character.height;
    } else if (t.spot && t.kind !== 'sim' && t.kind !== 'pet') {
      this.pos.set(t.spot[0], 0, t.spot[1]);
    }
  }

  endAction(completed) {
    const a = this.action;
    this.action = null;
    this.swingSeat = null;
    const pose = this.character.pose;
    pose.position.set(0, 0, 0); pose.rotation.set(0, 0, 0);
    if (a?.def.pose === 'lie' || a?.def.pose === 'sit') {
      // berdiri di samping
      const spot = a.target.spot;
      if (spot) this.pos.set(spot[0], 0, spot[1]);
    }
    if (a) this.events?.('end', { sim: this, def: a.def, id: a.id, target: a.target, completed });
    this.character.setExpression('senang');
  }

  faceTo(x, z) { this.yaw = Math.atan2(x - this.pos.x, z - this.pos.z); }

  update(dt, { night = false, gentle = false } = {}) {
    if (this.away) return;
    this.needs = decayNeeds(this.needs, dt, { night, gentle });
    if (this.heldBy) { this.heldBy.t -= dt; if (this.heldBy.t <= 0) this.heldBy = null; }
    if (this.bubble) { this.bubble.t -= dt; if (this.bubble.t <= 0) this.bubble = null; }

    if (this.state === 'walking') this.walk(dt);
    else if (this.state === 'acting') {
      const a = this.action;
      if (a) {
        const frac = a.duration > 0 ? dt / a.duration : 1;
        if (a.def.effects) this.needs = applyEffects(this.needs, a.def.effects, frac);
        a.t += dt;
        if (this.swingSeat) {
          const s = this.swingSeat;
          s.rotation.x = Math.sin(a.t * 2.4) * 0.55;
          s.updateMatrixWorld(true);
          const seatPos = new THREE.Vector3(0, -1.9, 0).applyMatrix4(s.matrixWorld);
          this.pos.set(seatPos.x, seatPos.y - 0.5 * this.character.height + 0.02, seatPos.z);
          this.character.group.rotation.set(s.rotation.x, 0, 0);
        }
        const done = a.def.pose === 'lie' && a.def.effects?.energi && this.needs.energi >= 99.5 && a.t > 4;
        if (a.t >= a.duration || done) {
          if (this.swingSeat) { this.swingSeat.rotation.x = 0; this.character.group.rotation.set(0, this.yaw, 0); this.pos.y = 0; }
          this.endAction(true);
          this.state = 'idle';
          this.next();
        }
      } else { this.state = 'idle'; }
    } else if (this.state === 'social') {
      this.socialT -= dt;
      if (this.socialDef?.effects) this.needs = applyEffects(this.needs, this.socialDef.effects, dt / this.socialDef.duration);
      if (this.socialT <= 0) { this.state = 'idle'; this.socialWith = null; this.play('Idle_Loop'); }
    } else if (this.state === 'idle') {
      this.idleTime += dt;
      if (this.queue.length) this.next();
    }
    if (this.state !== 'idle') this.idleTime = 0;
    this.character.update(dt);
  }

  walk(dt) {
    if (!this.path || this.path.length === 0) {
      // langkah terakhir menuju titik tepat (mis. di dalam pancuran)
      const d = this.finalDest;
      if (d && Math.hypot(d[0] - this.pos.x, d[1] - this.pos.z) > 0.05 && Math.hypot(d[0] - this.pos.x, d[1] - this.pos.z) < 1.6) {
        this.path = [d];
        this.finalDest = null;
        return;
      }
      this.path = null;
      this.play('Idle_Loop');
      this.startAction();
      return;
    }
    const [tx, tz] = this.path[0];
    const dx = tx - this.pos.x, dz = tz - this.pos.z;
    const dist = Math.hypot(dx, dz);
    const step = this.speed * dt;
    if (dist <= Math.max(0.08, step)) {
      this.pos.x = tx; this.pos.z = tz;
      this.path.shift();
    } else {
      this.pos.x += (dx / dist) * step;
      this.pos.z += (dz / dist) * step;
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - this.yaw;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      this.yaw += diff * Math.min(1, dt * 10);
      this.character.group.rotation.y = this.yaw;
    }
    // langkah kaki spasial
    this.stepAcc = (this.stepAcc ?? 0) + step;
    if (this.stepAcc > 0.7 * this.character.height && this.isPlayer) {
      this.stepAcc = 0;
      audio.footstep(this.pos, this.character.height < 0.8);
    }
  }
}

/** Hewan peliharaan sederhana (kucing) yang mengikuti pemilik. */
export class Pet {
  constructor(color = 0xe0a060) {
    const g = new THREE.Group();
    const fur = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 12), fur);
    body.rotation.x = Math.PI / 2; body.position.y = 0.2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), fur); head.position.set(0, 0.3, 0.22);
    const earG = new THREE.ConeGeometry(0.035, 0.07, 6);
    for (const sx of [-0.05, 0.05]) { const e = new THREE.Mesh(earG, fur); e.position.set(sx, 0.4, 0.22); g.add(e); }
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x1d3b1d, roughness: 0.1 });
    for (const sx of [-0.035, 0.035]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), eyeM); e.position.set(sx, 0.32, 0.31); g.add(e); }
    this.tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.25, 4, 8), fur);
    this.tail.position.set(0, 0.32, -0.25); this.tail.rotation.x = -0.6;
    this.legs = [];
    for (const [x, z] of [[-0.06, 0.12], [0.06, 0.12], [-0.06, -0.12], [0.06, -0.12]]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), fur); l.position.set(x, 0.07, z); g.add(l); this.legs.push(l);
    }
    g.add(body, head, this.tail);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    this.group = g;
    this.happy = 70;
    this.interact = { name: 'Kucing', icon: '🐱', kind: 'pet', pet: this, actions: ['elus'] };
    g.traverse((o) => { o.userData.interact = this.interact; });
    this.t = 0;
  }

  update(dt, owner) {
    this.t += dt;
    this.happy = Math.max(0, this.happy - dt * 0.4);
    const p = this.group.position;
    const tx = owner.x + 0.9, tz = owner.z + 0.5;
    const d = Math.hypot(tx - p.x, tz - p.z);
    const moving = d > 1.2;
    if (moving) {
      const sp = Math.min(d, 3.2) * dt * 1.4;
      p.x += ((tx - p.x) / d) * sp; p.z += ((tz - p.z) / d) * sp;
      this.group.rotation.y = Math.atan2(tx - p.x, tz - p.z);
    }
    this.legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(this.t * 14 + i * Math.PI) * 0.6 : 0; });
    this.tail.rotation.z = Math.sin(this.t * (this.happy > 50 ? 6 : 2)) * 0.4;
  }
}
