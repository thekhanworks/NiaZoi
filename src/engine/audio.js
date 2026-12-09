// Audio spasial (lapisan "4D": suara datang dari arah sumbernya) — semua disintesis
// dengan Web Audio, tanpa file berlisensi. Plus suara narator (TTS bawaan macOS) dan getar
// gamepad bila ada.

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.voiceOn = true;
    this.hapticsOn = true;
    this.emitters = [];
    this.rainGain = null;
  }

  /** Harus dipanggil dari gestur pengguna (klik pertama). */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
    this.noiseBuf = this.makeNoise(2);
    this.startAmbience();
  }

  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }

  makeNoise(seconds) {
    const len = this.ctx.sampleRate * seconds;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  panner(x, y, z) {
    const p = this.ctx.createPanner();
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = 2; p.maxDistance = 80; p.rolloffFactor = 1.3;
    p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z;
    p.connect(this.master);
    return p;
  }

  setListener(camera) {
    if (!this.ctx) return;
    const l = this.ctx.listener, t = this.ctx.currentTime;
    const p = camera.position;
    const f = camera.getWorldDirection(camera.userData._dir ??= camera.position.clone());
    if (l.positionX) {
      l.positionX.setTargetAtTime(p.x, t, 0.05); l.positionY.setTargetAtTime(p.y, t, 0.05); l.positionZ.setTargetAtTime(p.z, t, 0.05);
      l.forwardX.setTargetAtTime(f.x, t, 0.05); l.forwardY.setTargetAtTime(f.y, t, 0.05); l.forwardZ.setTargetAtTime(f.z, t, 0.05);
      l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0;
    } else {
      l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0);
    }
  }

  startAmbience() {
    const c = this.ctx;
    // angin lembut
    const wind = c.createBufferSource(); wind.buffer = this.noiseBuf; wind.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const g = c.createGain(); g.gain.value = 0.05;
    wind.connect(lp).connect(g).connect(this.master); wind.start();
    // hujan (dinyalakan oleh setRain)
    const rain = c.createBufferSource(); rain.buffer = this.noiseBuf; rain.loop = true;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200;
    this.rainGain = c.createGain(); this.rainGain.gain.value = 0;
    rain.connect(hp).connect(this.rainGain).connect(this.master); rain.start();
  }

  setRain(on) { if (this.rainGain) this.rainGain.gain.setTargetAtTime(on ? 0.12 : 0, this.ctx.currentTime, 1.5); }

  /** Sumber suara berulang di dunia: 'burung', 'air', 'mobil'. */
  addEmitter(kind, obj, opts = {}) { this.emitters.push({ kind, obj, next: Math.random() * 3, opts, node: null }); }

  update(dt, isNight) {
    if (!this.ctx) return;
    for (const e of this.emitters) {
      const wp = e.obj.getWorldPosition ? e.obj.getWorldPosition(e._v ??= e.obj.position.clone()) : e.obj.position;
      if (e.kind === 'air' || e.kind === 'mobil') {
        if (!e.node) e.node = this.loop(e.kind, wp);
        e.node.pan.positionX.value = wp.x; e.node.pan.positionY.value = wp.y; e.node.pan.positionZ.value = wp.z;
        continue;
      }
      e.next -= dt;
      if (e.next <= 0) {
        e.next = 2 + Math.random() * 6;
        if (e.kind === 'burung' && !isNight) this.chirp(wp);
        if (e.kind === 'jangkrik' && isNight) this.cricket(wp);
      }
    }
  }

  loop(kind, p) {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = c.createBiquadFilter();
    const g = c.createGain();
    if (kind === 'air') { f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; g.gain.value = 0.25; }
    else { f.type = 'lowpass'; f.frequency.value = 180; g.gain.value = 0.35; }
    const pan = this.panner(p.x, p.y, p.z);
    src.connect(f).connect(g).connect(pan); src.start();
    return { src, pan };
  }

  chirp(p) {
    const c = this.ctx, t = c.currentTime;
    const pan = this.panner(p.x, p.y, p.z);
    const notes = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < notes; i++) {
      const o = c.createOscillator(), g = c.createGain();
      const t0 = t + i * 0.11;
      const base = 2600 + Math.random() * 1600;
      o.frequency.setValueAtTime(base, t0);
      o.frequency.exponentialRampToValueAtTime(base * (0.7 + Math.random() * 0.6), t0 + 0.08);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.09, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
      o.connect(g).connect(pan); o.start(t0); o.stop(t0 + 0.1);
    }
  }

  cricket(p) {
    const c = this.ctx, t = c.currentTime;
    const pan = this.panner(p.x, p.y, p.z);
    for (let i = 0; i < 6; i++) {
      const o = c.createOscillator(), g = c.createGain();
      const t0 = t + i * 0.06;
      o.frequency.value = 4400;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.03, t0 + 0.01); g.gain.linearRampToValueAtTime(0, t0 + 0.04);
      o.connect(g).connect(pan); o.start(t0); o.stop(t0 + 0.05);
    }
  }

  footstep(p, soft = false) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = soft ? 500 : 900;
    const g = c.createGain();
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    src.connect(f).connect(g).connect(this.panner(p.x, p.y, p.z));
    src.start(t, Math.random(), 0.08);
  }

  tone(freqs, { type = 'sine', dur = 0.15, gap = 0.09, vol = 0.18 } = {}) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    freqs.forEach((fq, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = fq;
      const t0 = t + i * gap;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + dur + 0.02);
    });
  }

  coin() { this.tone([988, 1319], { type: 'triangle', dur: 0.25, gap: 0.08 }); this.rumble(0.25, 60); }
  click() { this.tone([660], { dur: 0.06, vol: 0.08 }); }
  happy() { this.tone([523, 659, 784, 1047], { type: 'triangle', dur: 0.3, gap: 0.1 }); this.rumble(0.4, 180); }
  soft() { this.tone([440, 392], { dur: 0.25, gap: 0.12, vol: 0.1 }); }
  purr() { this.tone([70, 72, 70, 74], { type: 'sawtooth', dur: 0.2, gap: 0.18, vol: 0.05 }); this.rumble(0.15, 700); }

  /** Haptics: getar gamepad (Mac + controller). */
  rumble(strength = 0.3, ms = 100) {
    if (!this.hapticsOn) return;
    for (const gp of navigator.getGamepads?.() ?? []) {
      gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength });
    }
  }

  /** Narator: semua instruksi dibacakan untuk anak yang belum bisa membaca. */
  speak(text, lang = 'id-ID') {
    if (!this.voiceOn || !window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find((x) => x.lang === lang && /Damayanti|Indonesia/i.test(x.name)) ?? voices.find((x) => x.lang?.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    u.rate = 0.95; u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  }
}

export const audio = new AudioEngine();
