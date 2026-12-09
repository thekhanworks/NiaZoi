// Layar profil keluarga, layar usia netral, parent gate, pengaturan, dongeng, waktu habis.
import { el, btn, openScreen, closeScreen, closeAll, closeButton, toast } from './ui.js';
import { audio } from '../engine/audio.js';
import { bandForAge, BANDS, rulesFor } from '../game/age.js';
import { QUALITY } from '../engine/graphics.js';
import { rng } from '../core/rng.js';

const FACE = { kecil: '🧒', anak: '👦', remaja: '🧑', dewasa: '🧑‍🦱' };
export const faceFor = (p) => (p.age >= 60 ? '👵' : FACE[bandForAge(p.age).id]);

export function profileScreen(game) {
  const save = game.save;
  const card = el('div', { class: 'card' });
  const render = () => {
    card.innerHTML = '';
    card.append(
      el('h2', {}, '🏡 Keluarga di Kota Kecilku'),
      el('p', { class: 'sub' }, 'Pilih siapa yang main. Tiap anggota punya karakter, dompet, dan level sendiri.'),
    );
    const grid = el('div', { class: 'profiles' });
    for (const p of save.profiles) {
      const c = el('button', { class: 'pcard' },
        el('div', { class: 'face' }, faceFor(p)),
        el('div', { class: 'nm' }, p.name),
        el('div', { class: 'meta' }, `${BANDS[bandForAge(p.age).id].label}`),
        el('div', { class: 'meta' }, `🪙 ${Math.floor(p.wallet)} · ⭐ ${p.stars}`));
      c.addEventListener('click', () => { audio.unlock(); audio.click(); closeScreen(); game.startPlaying(p.id); });
      c.addEventListener('mouseenter', () => audio.speak(p.name));
      grid.append(c);
    }
    const add = el('button', { class: 'pcard add' }, el('div', { class: 'face' }, '➕'), el('div', { class: 'nm' }, 'Tambah anggota'));
    add.addEventListener('click', () => {
      audio.unlock();
      const proceed = () => ageScreen(game, (birthYear) => nameScreen(game, birthYear));
      // Profil pertama boleh dibuat langsung; berikutnya lewat parent gate.
      if (save.profiles.length === 0) proceed(); else parentGate(proceed);
    });
    grid.append(add);
    card.append(grid);
    card.append(el('div', { class: 'row' },
      btn('⚙️ Pengaturan orang tua', () => parentGate(() => settingsScreen(game)), { cls: 'btn ghost' }),
      el('span', { class: 'hint' }, 'Semua data tersimpan di Mac ini saja. Tanpa iklan, tanpa internet.')));
  };
  render();
  openScreen(card, { dismissable: false });
  audio.speak('Siapa yang mau main?');
}

/** Layar usia netral (PDF): tanpa jawaban bawaan, usia tidak jelas = anak. */
export function ageScreen(game, done) {
  const now = new Date().getFullYear();
  const card = el('div', { class: 'card' },
    el('h2', {}, '🎂 Tahun berapa kamu lahir?'),
    el('p', { class: 'sub' }, 'Anak kecil bisa minta bantuan Ayah atau Bunda. Pilih tahunnya:'));
  const years = el('div', { class: 'years' });
  for (let y = now - 3; y >= now - 90; y--) {
    years.append(btn(String(y), () => { closeScreen(); done(y); }, { cls: '' }));
  }
  card.append(years, el('div', { class: 'row', style: { marginTop: '14px' } }, btn('Batal', () => closeScreen(), { cls: 'btn ghost' })));
  openScreen(card);
  audio.speak('Tahun berapa kamu lahir?');
}

const KID_NAMES = ['Khanha', 'Nia', 'Zoi', 'Raka', 'Bima', 'Sasa', 'Lala', 'Dodi'];
function nameScreen(game, birthYear) {
  const age = new Date().getFullYear() - birthYear;
  const band = bandForAge(age);
  const input = el('input', { class: 'text', placeholder: 'Nama', maxlength: 16 });
  const chips = el('div', { class: 'chips' }, ...KID_NAMES.map((n) => btn(n, () => { input.value = n; audio.speak(n); }, { cls: 'chip' })));
  const card = el('div', { class: 'card', style: { width: 'min(560px, 92vw)' } },
    el('h2', {}, '✏️ Siapa namamu?'),
    el('p', { class: 'sub' }, `${band.label}. ${band.reads ? '' : 'Ayah/Bunda bisa bantu mengetik, atau pilih nama di bawah.'}`),
    input, chips,
    el('div', { class: 'row', style: { marginTop: '18px' } },
      btn('Lanjut ▶', () => {
        const name = input.value.trim() || KID_NAMES[Math.floor(rng() * KID_NAMES.length)];
        const p = game.createProfile(name, birthYear);
        closeAll(); // tutup layar nama + layar profil
        game.openCreator(p.id, { firstTime: true });
      }, { cls: 'btn big' }),
      btn('Batal', () => closeScreen(), { cls: 'btn ghost' })));
  openScreen(card);
  setTimeout(() => input.focus(), 50);
  audio.speak('Siapa namamu?');
}

/** Parent gate: tahan tombol 2 detik lalu jawab perkalian (anak 4 tahun tidak bisa lewat sendiri). */
export function parentGate(onPass) {
  const a = rng.int(6, 9), b = rng.int(6, 9);
  const opts = rng.shuffle([a * b, a * b + rng.int(1, 5), a * b - rng.int(1, 5)]);
  let held = false;
  const hold = el('button', { class: 'btn warn big' }, '✋ Tahan 2 detik');
  const qBox = el('div', { style: { visibility: 'hidden', marginTop: '16px' } },
    el('div', { style: { fontSize: '26px', fontWeight: 800, marginBottom: '10px' } }, `${a} × ${b} = ?`),
    el('div', { class: 'row' }, ...opts.map((v) => btn(String(v), () => {
      if (v === a * b && held) { closeScreen(); onPass(); } else { closeScreen(); toast('Khusus orang tua 🙂'); }
    }, { cls: 'btn ghost big' }))));
  let timer = null;
  hold.addEventListener('pointerdown', () => { timer = setTimeout(() => { held = true; qBox.style.visibility = 'visible'; hold.textContent = '✔'; }, 2000); });
  for (const ev of ['pointerup', 'pointerleave']) hold.addEventListener(ev, () => clearTimeout(timer));
  const card = el('div', { class: 'card modal', style: { width: 'min(520px, 92vw)', textAlign: 'center' } },
    closeButton(),
    el('h2', {}, '🔒 Khusus orang tua'),
    el('p', { class: 'sub' }, 'Tahan tombol, lalu jawab soalnya.'),
    hold, qBox);
  openScreen(card);
}

export function settingsScreen(game) {
  const s = game.save.settings;
  const sel = (value, options, onChange) => {
    const x = el('select', {}, ...options.map(([v, l]) => el('option', { value: v, selected: v === value }, l)));
    x.addEventListener('change', () => onChange(x.value));
    return x;
  };
  const prof = game.save.profiles;
  const limits = el('div', {}, el('div', { class: 'section-title' }, '⏱️ Batas waktu main harian'),
    ...prof.map((p) => el('div', { class: 'row' }, el('b', { style: { minWidth: '120px' } }, p.name),
      sel(String(p.dailyLimit), [['0', 'Tanpa batas'], ['20', '20 menit'], ['30', '30 menit'], ['45', '45 menit'], ['60', '60 menit (saran WHO 3–4 th)'], ['90', '90 menit'], ['120', '120 menit']].filter(([v]) => !(rulesFor(p.age).timeLimitRequired && v === '0')),
        (v) => { p.dailyLimit = Number(v); game.persist(); }),
      el('span', { class: 'hint' }, `hari ini ${Math.round(p.timeLog?.minutes ?? 0)} menit`),
      btn('🗑️', () => { if (confirm(`Hapus profil ${p.name}?`)) { game.deleteProfile(p.id); closeScreen(); settingsScreen(game); } }, { cls: 'btn ghost', title: 'Hapus profil' }))));
  const card = el('div', { class: 'card modal settings', style: { width: 'min(720px, 94vw)' } },
    closeButton(),
    el('h2', {}, '⚙️ Pengaturan'),
    el('div', { class: 'row' }, el('b', {}, 'Kualitas grafis'), sel(s.quality, Object.entries(QUALITY).map(([k, q]) => [k, q.label]), (v) => { s.quality = v; game.gfx.setQuality(v); game.persist(); })),
    el('div', { class: 'row' }, el('b', {}, 'Jam game'), sel(s.clock, [['cepat', 'Cepat (1 detik = 1 menit)'], ['asli', 'Ikut jam Mac (asli)']], (v) => { s.clock = v; game.clock.mode = v; game.persist(); })),
    el('div', { class: 'row' }, el('b', {}, 'Narator suara'), sel(s.voice ? '1' : '0', [['1', 'Nyala'], ['0', 'Mati']], (v) => { s.voice = v === '1'; audio.voiceOn = s.voice; game.persist(); })),
    el('div', { class: 'row' }, el('b', {}, 'Getar controller'), sel(s.haptics ? '1' : '0', [['1', 'Nyala'], ['0', 'Mati']], (v) => { s.haptics = v === '1'; audio.hapticsOn = s.haptics; game.persist(); })),
    el('div', { class: 'row' }, el('b', {}, 'Volume'), (() => { const r = el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.volume }); r.addEventListener('input', () => { s.volume = Number(r.value); audio.setVolume(s.volume); game.persist(); }); return r; })()),
    limits,
    el('p', { class: 'hint' }, 'Kamera & mikrofon belum dipakai di versi ini. Tidak ada data yang dikirim ke internet.'));
  openScreen(card);
}

const STORIES = [
  { title: 'Kancil dan Buaya', pages: [['🦌', 'Suatu hari, Kancil ingin menyeberang sungai yang penuh buaya.'], ['🐊', 'Kancil berkata, "Raja menyuruhku menghitung kalian semua! Ayo berbaris!"'], ['🔢', 'Buaya berbaris. Kancil melompat sambil berhitung: satu, dua, tiga, empat, lima!'], ['🌳', 'Kancil sampai di seberang. Hitungan bisa menolong kita! Tamat.']] },
  { title: 'Bawang Merah Bawang Putih', pages: [['🧅', 'Bawang Putih anak yang rajin dan baik hati.'], ['🎃', 'Ia menolong seorang nenek, dan diberi labu kecil.'], ['✨', 'Labu itu berisi hadiah. Kebaikan selalu dibalas kebaikan. Tamat.']] },
  { title: 'The Little Star', pages: [['⭐', 'Twinkle, twinkle, little star. Bintang kecil bersinar di langit.'], ['🌙', 'Bintang berkata: Good night, moon! Selamat malam, bulan!'], ['😴', 'Ayo tidur. Good night! Selamat tidur. Tamat.']] },
];

export function storyScreen(game, { teller = 'Nenek', onDone } = {}) {
  const s = STORIES[Math.floor(rng() * STORIES.length)];
  let i = 0;
  const card = el('div', { class: 'card modal story' });
  const render = () => {
    const [art, text] = s.pages[i];
    card.innerHTML = '';
    card.append(closeButton(), el('div', { class: 'hint' }, `📚 ${teller} bercerita: ${s.title}`), el('div', { class: 'art' }, art), el('div', { class: 'page' }, text),
      el('div', { class: 'row', style: { justifyContent: 'space-between' } },
        btn('🔊', () => audio.speak(text, /Twinkle|Good night/.test(text) ? 'id-ID' : 'id-ID'), { cls: 'btn ghost' }),
        btn(i < s.pages.length - 1 ? 'Lanjut ▶' : 'Tamat ✔', () => { if (i < s.pages.length - 1) { i++; render(); } else closeScreen(); }, { cls: 'btn big', speak: 'Lanjut' })));
    audio.speak(text);
  };
  render();
  openScreen(card, { onClose: onDone });
}

export function timeOverScreen(game, profile) {
  const card = el('div', { class: 'card timeover' },
    el('div', { class: 'big' }, '😴'),
    el('h2', {}, `Waktunya istirahat, ${profile.name}!`),
    el('p', { class: 'sub' }, 'Karaktermu sudah mengantuk. Main lagi besok ya!'),
    el('div', { class: 'row', style: { justifyContent: 'center' } },
      btn('👨‍👩‍👧 Ganti pemain', () => { closeScreen(); game.toProfiles(); }, { cls: 'btn big' }),
      btn('🔒 Tambah 15 menit', () => parentGate(() => { profile.dailyLimit += 15; game.persist(); closeScreen(); }), { cls: 'btn ghost' })));
  openScreen(card, { dismissable: false });
  audio.speak(`Waktunya istirahat, ${profile.name}. Main lagi besok ya!`);
}
