// HUD: profil, koin, jam, kebutuhan, misi harian, antrean aksi, menu pie, gelembung emosi.
import * as THREE from 'three';
import { el, btn, root } from './ui.js';
import { NEED_KEYS, NEED_INFO, mood } from '../sim/needs.js';
import { ACTIONS } from '../sim/actions.js';
import { WEATHER } from '../game/missions.js';
import { currentChapter, chaptersFor } from '../game/chapters.js';
import { bandForAge } from '../game/age.js';
import { audio } from '../engine/audio.js';
import { faceFor } from './screens.js';

const needColor = (v) => (v > 60 ? '#3ecf8e' : v > 30 ? '#f4c152' : '#ef6461');

export class Hud {
  constructor(game) {
    this.game = game;
    this.node = el('div', { id: 'hud' });
    root().append(this.node);
    this.top = el('div', { class: 'hud-top' });
    this.who = el('div', { class: 'pill' });
    this.timePill = el('div', { class: 'pill' });
    this.tools = el('div', { class: 'tools' });
    this.top.append(this.who, this.timePill, this.tools);
    this.needs = el('div', { class: 'hud-needs' });
    this.missions = el('div', { class: 'hud-missions' });
    this.chapter = el('div', { class: 'hud-chapter' });
    this.right = el('div', { class: 'hud-right' }, this.chapter, this.missions);
    this.queue = el('div', { class: 'hud-queue' });
    this.labels = el('div');
    this.node.append(this.top, this.needs, this.right, this.queue, this.labels);
    this.buildTools();
    this.pie = null;
    this.bubbleEls = new Map();
    this.v = new THREE.Vector3();
  }

  buildTools() {
    const g = this.game;
    const tool = (icon, title, fn, speak) => btn(icon, fn, { cls: 'tool', title, speak: speak ?? title });
    this.followBtn = tool('🎯', 'Kamera ikut karakter', () => { g.follow = !g.follow; this.followBtn.classList.toggle('on', g.follow); });
    this.followBtn.classList.add('on');
    this.wallBtn = tool('🧱', 'Dinding: potong / rendah / penuh', () => {
      const order = ['potong', 'rendah', 'penuh'];
      g.save.settings.walls = order[(order.indexOf(g.save.settings.walls) + 1) % order.length];
      this.wallBtn.title = `Dinding: ${g.save.settings.walls}`;
      audio.speak(`Dinding ${g.save.settings.walls}`);
    });
    this.tools.append(
      this.followBtn, this.wallBtn,
      tool('📷', 'Foto (simpan gambar)', () => g.photo()),
      tool('👨‍👩‍👧', 'Ganti pemain', () => g.toProfiles(), 'Ganti pemain'),
      tool('⚙️', 'Pengaturan (orang tua)', () => g.openSettings(), 'Pengaturan'),
    );
  }

  update(dt) {
    const g = this.game, p = g.activeProfile, sim = g.activeSim;
    if (!p || !sim) return;
    document.body.classList.toggle('kid', g.kidMode);
    // atas
    const jar = p.celengan?.goal ? ` · 🫙 ${p.celengan.saved}/${p.celengan.goal}` : '';
    const whoHtml = `<span class="who">${faceFor(p)} ${p.name}</span><span class="coin">🪙 ${Math.floor(p.wallet)}</span><span class="star">⭐ ${p.stars}</span>${jar ? `<span>${jar}</span>` : ''}<span>🏠 ${Math.floor(g.save.family.fund)}</span>`;
    if (this._who !== whoHtml) { this.who.innerHTML = whoHtml; this._who = whoHtml; }
    const w = WEATHER[g.save.family.weather] ?? WEATHER.cerah;
    const m = g.clock.moment;
    const timeHtml = `<span class="clock">${g.clock.text()}</span><span>${m.icon} ${g.kidMode ? '' : m.label}</span><span title="${w.label}">${w.icon}</span><span>Hari ${g.save.family.day}</span>`;
    if (this._time !== timeHtml) { this.timePill.innerHTML = timeHtml; this._time = timeHtml; }

    // kebutuhan
    const md = mood(sim.needs);
    const key = NEED_KEYS.map((k) => Math.round(sim.needs[k] / 2)).join(',') + md.emoji;
    if (this._needs !== key) {
      this._needs = key;
      this.needs.innerHTML = '';
      this.needs.append(el('div', { class: 'mood' }, el('span', { class: 'em' }, md.emoji), g.kidMode ? '' : md.label));
      for (const k of NEED_KEYS) {
        const v = sim.needs[k];
        const row = el('div', { class: 'need', title: NEED_INFO[k].label },
          el('span', { class: 'ic' }, NEED_INFO[k].icon),
          el('div', { class: 'track' }, el('div', { class: 'fill', style: { width: `${v}%`, background: needColor(v) } })));
        row.addEventListener('mouseenter', () => audio.speak(v < 35 ? NEED_INFO[k].low : NEED_INFO[k].label));
        this.needs.append(row);
      }
    }

    // bab cerita
    const band = bandForAge(p.age).id;
    const cs = p.chapter;
    const ch = cs?.started ? currentChapter(cs, band) : null;
    const ckey = ch ? `${ch.id}|${cs.done.join(',')}` : 'none';
    if (this._chapter !== ckey) {
      this._chapter = ckey;
      this.chapter.innerHTML = '';
      this.chapter.style.display = ch ? '' : 'none';
      if (ch) {
        const n = chaptersFor(band).indexOf(ch) + 1;
        const nextIdx = ch.steps.findIndex((_, i) => !cs.done.includes(i));
        this.chapter.append(
          el('h4', {}, el('span', {}, `📖 Bab ${n}: ${ch.title}`), el('span', {}, `${cs.done.length}/${ch.steps.length}`)),
          el('div', { class: 'steps' }, ...ch.steps.map((st, i) => {
            const b = el('div', { class: `st${cs.done.includes(i) ? ' done' : i === nextIdx ? ' next' : ''}`, title: st.label }, cs.done.includes(i) ? '✅' : st.icon);
            b.addEventListener('click', (e) => { e.stopPropagation(); audio.speak(st.speak); g.guideChapterStep(st); });
            return b;
          })),
          el('div', { class: 'cur' }, nextIdx >= 0 ? `➡️ ${ch.steps[nextIdx].label}` : ''));
        this.chapter.onclick = () => { if (nextIdx >= 0) { audio.speak(ch.steps[nextIdx].speak); g.guideChapterStep(ch.steps[nextIdx]); } };
      }
    }

    // misi
    const ms = p.daily?.missions ?? [];
    const mkey = ms.map((x) => `${x.id}${x.progress}${x.done}`).join('|');
    if (this._missions !== mkey) {
      this._missions = mkey;
      this.missions.innerHTML = '';
      const done = ms.filter((x) => x.done).length;
      this.missions.append(el('h4', {}, el('span', {}, '📋 Misi hari ini'), el('span', {}, `${done}/${ms.length}`)));
      for (const x of ms) {
        const row = el('div', { class: `mission${x.done ? ' done' : ''}` },
          el('span', { class: 'mi' }, x.done ? '✅' : x.icon),
          el('span', { class: 'ml' }, g.kidMode ? '' : x.label),
          el('span', { class: 'mp' }, x.goal > 1 ? `${x.progress}/${x.goal}` : ''));
        row.addEventListener('click', () => { audio.speak(x.speak); g.guideMission(x); });
        row.addEventListener('mouseenter', () => { if (g.kidMode) audio.speak(x.speak); });
        this.missions.append(row);
      }
    }

    // antrean aksi
    const items = [];
    if (sim.action) items.push({ icon: sim.action.def.icon, cur: true, prog: sim.action.t / Math.max(0.01, sim.action.duration), i: -1 });
    else if (sim.state === 'walking' && sim.job && !sim.job.move) items.push({ icon: ACTIONS[sim.job.actionId]?.icon ?? '🚶', cur: true, prog: 0, i: -1 });
    sim.queue.forEach((j, i) => items.push({ icon: j.move ? '🚶' : ACTIONS[j.actionId]?.icon ?? '❔', i }));
    const qkey = items.map((x) => `${x.icon}${Math.round((x.prog ?? 0) * 20)}`).join();
    if (this._q !== qkey) {
      this._q = qkey;
      this.queue.innerHTML = '';
      for (const it of items) {
        const q = el('button', { class: `qitem${it.cur ? ' cur' : ''}`, title: 'Klik untuk batal' }, it.icon, it.cur ? el('div', { class: 'prog' }, el('i', { style: { width: `${Math.min(100, it.prog * 100)}%` } })) : '');
        q.addEventListener('click', () => { audio.click(); sim.cancelJob(it.i); });
        this.queue.append(q);
      }
    }

    this.updateBubbles();
  }

  /** Gelembung emoji & nama di atas kepala (proyeksi 3D → layar). */
  updateBubbles() {
    const g = this.game, cam = g.gfx.camera;
    const seen = new Set();
    for (const s of g.sims) {
      if (s.away) continue;
      const showName = s !== g.activeSim;
      const head = this.v.copy(s.pos); head.y += 2.05 * s.character.height + 0.15;
      head.project(cam);
      const visible = head.z < 1 && Math.abs(head.x) < 1.1 && Math.abs(head.y) < 1.1;
      const x = (head.x * 0.5 + 0.5) * window.innerWidth, y = (-head.y * 0.5 + 0.5) * window.innerHeight;
      let rec = this.bubbleEls.get(s);
      if (!rec) { rec = { b: el('div', { class: 'bubble' }), n: el('div', { class: 'nametag' }, s.name) }; this.labels.append(rec.b, rec.n); this.bubbleEls.set(s, rec); }
      seen.add(s);
      rec.b.style.display = visible && s.bubble ? 'block' : 'none';
      if (s.bubble) { rec.b.textContent = s.bubble.emoji; rec.b.style.left = `${x}px`; rec.b.style.top = `${y - 18}px`; }
      const dist = s.pos.distanceTo(cam.position);
      rec.n.style.display = visible && showName && dist < 30 ? 'block' : 'none';
      rec.n.style.left = `${x}px`; rec.n.style.top = `${y + 8}px`;
    }
    for (const [s, rec] of this.bubbleEls) if (!seen.has(s)) { rec.b.remove(); rec.n.remove(); this.bubbleEls.delete(s); }
  }

  /** Menu pie di posisi layar. options: [{icon,label,onPick}] */
  showPie(x, y, title, options) {
    this.hidePie();
    const pie = el('div', { class: 'pie', style: { left: `${x}px`, top: `${y}px` } });
    pie.append(el('div', { class: 'title', style: { left: '0px', top: '-8px' } }, title));
    const n = options.length;
    const R = this.game.kidMode ? 110 : 120;
    options.forEach((o, i) => {
      const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2 * (n <= 2 ? 0.5 : 1) + (n <= 2 ? Math.PI / 4 : 0);
      const b = el('button', { class: 'opt', style: { left: `${Math.cos(a) * R}px`, top: `${Math.sin(a) * R + 20}px`, animationDelay: `${i * 30}ms` } },
        el('span', { class: 'i' }, o.icon), el('span', { class: 'l' }, o.label));
      b.addEventListener('click', (e) => { e.stopPropagation(); audio.click(); this.hidePie(); o.onPick(); });
      b.addEventListener('mouseenter', () => { if (this.game.kidMode) audio.speak(o.label); });
      pie.append(b);
    });
    root().append(pie);
    this.pie = pie;
    if (this.game.kidMode) audio.speak(title);
  }

  hidePie() { this.pie?.remove(); this.pie = null; }

  show(on) { this.node.style.display = on ? 'block' : 'none'; if (!on) this.hidePie(); }
}
