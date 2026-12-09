// Definisi aksi interaksi (gaya life-sim: klik objek → pilih aksi → karakter berjalan dan melakukannya).
// effects = total perubahan kebutuhan selama durasi (detik nyata).

export const ACTIONS = {
  tidur: { label: 'Tidur', icon: '😴', anim: 'Idle_Loop', animSpeed: 0.15, pose: 'lie', duration: 22, effects: { energi: 100 }, mission: 'tidur', expression: 'senang' },
  tidur_siang: { label: 'Tidur siang', icon: '💤', anim: 'Idle_Loop', animSpeed: 0.15, pose: 'lie', duration: 9, effects: { energi: 35 } },
  ganti_baju: { label: 'Ganti baju', icon: '👕', anim: 'Interact', duration: 1.2, special: 'wardrobe' },
  mandi: { label: 'Mandi', icon: '🚿', anim: 'Idle_Loop', duration: 8, effects: { bersih: 100, senang: 5 }, mission: 'mandi', fx: 'steam' },
  cuci_tangan: { label: 'Cuci tangan', icon: '🧼', anim: 'Interact', duration: 3, effects: { bersih: 20 } },
  cermin: { label: 'Ubah penampilan', icon: '🪞', anim: 'Idle_Loop', duration: 0.8, special: 'creator' },
  camilan: { label: 'Ambil camilan', icon: '🍎', anim: 'PickUp_Table', duration: 4, effects: { lapar: 25, senang: 5 } },
  masak: { label: 'Masak (mini game koki)', icon: '🍳', anim: 'Interact', duration: 1.5, special: 'cook' },
  makan: { label: 'Makan', icon: '🥣', anim: 'Sitting_Talking_Loop', pose: 'sit', duration: 9, effects: { lapar: 80, senang: 5 }, mission: 'sarapan' },
  nonton: { label: 'Nonton TV', icon: '📺', anim: 'Sitting_Idle_Loop', pose: 'sit', duration: 12, effects: { senang: 45, energi: -5 }, tv: true },
  duduk: { label: 'Duduk santai', icon: '🛋️', anim: 'Sitting_Idle_Loop', pose: 'sit', duration: 7, effects: { energi: 12, senang: 8 } },
  baca: { label: 'Baca buku', icon: '📖', anim: 'Idle_Talking_Loop', duration: 9, effects: { senang: 25 }, minBand: 'anak' },
  dongeng: { label: 'Dengar dongeng', icon: '📚', anim: 'Sitting_Idle_Loop', pose: 'floor', duration: 1, special: 'story', mission: 'dongeng' },
  main_mainan: { label: 'Main mainan', icon: '🧸', anim: 'Fixing_Kneeling', duration: 9, effects: { senang: 50, energi: -5, bersih: -5 } },
  lihat_bebek: { label: 'Lihat bebek', icon: '🦆', anim: 'Idle_Loop', duration: 6, effects: { senang: 15 }, mission: 'taman' },
  ayunan: { label: 'Main ayunan', icon: '🎠', anim: 'Sitting_Idle_Loop', pose: 'swing', duration: 10, effects: { senang: 55, energi: -8 }, mission: 'taman' },
  perosotan: { label: 'Main perosotan', icon: '🛝', anim: 'Jump_Loop', duration: 5, effects: { senang: 40, energi: -6 }, mission: 'taman' },
  duduk_taman: { label: 'Duduk di bangku', icon: '🪑', anim: 'Sitting_Idle_Loop', pose: 'sit', duration: 7, effects: { energi: 12, sosial: 5 } },
  belanja: { label: 'Masuk toko', icon: '🛍️', duration: 0.5, special: 'shop' },
  kerja: { label: 'Sekolah / kerja', icon: '💼', duration: 0.5, special: 'work' },
  bank: { label: 'Bank & kafe', icon: '🏦', duration: 0.5, special: 'bank' },
  kunjungi: { label: 'Kunjungi kakek-nenek', icon: '👵', duration: 0.5, special: 'story' },
  main_piano: { label: 'Main piano', icon: '🎹', anim: 'Interact', duration: 8, effects: { senang: 45 } },
  lihat_ikan: { label: 'Lihat ikan', icon: '🐠', anim: 'Idle_Loop', duration: 6, effects: { senang: 20 } },
  belajar: { label: 'Belajar (latihan soal)', icon: '✏️', anim: 'Sitting_Idle_Loop', duration: 0.5, special: 'study' },
  // sosial (target = sim lain)
  ngobrol: { label: 'Ngobrol', icon: '💬', anim: 'Idle_Talking_Loop', duration: 7, effects: { sosial: 40, senang: 8 }, social: true, mission: 'ngobrol' },
  dansa_bareng: { label: 'Dansa bareng', icon: '💃', anim: 'Dance_Loop', duration: 8, effects: { senang: 40, sosial: 25, energi: -8 }, social: true, mission: 'ngobrol' },
  peluk: { label: 'Peluk', icon: '🤗', anim: 'Idle_Loop', duration: 3, effects: { sosial: 25, senang: 10 }, social: true },
  dongeng_nenek: { label: 'Minta dongeng', icon: '📚', anim: 'Sitting_Idle_Loop', pose: 'floor', duration: 1, special: 'story', social: true, mission: 'dongeng' },
  kendalikan: { label: 'Main sebagai dia', icon: '🎮', duration: 0, special: 'switch' },
  // diri sendiri
  dansa: { label: 'Dansa', icon: '💃', anim: 'Dance_Loop', duration: 8, effects: { senang: 30, energi: -6 }, self: true },
  senam: { label: 'Senam pagi', icon: '🤸', anim: 'Dance_Loop', duration: 1, special: 'exercise', self: true },
  elus: { label: 'Elus kucing', icon: '🐱', anim: 'Crouch_Idle_Loop', duration: 4, effects: { senang: 25, sosial: 10 }, pet: true },
};

const BAND_ORDER = ['kecil', 'anak', 'remaja', 'dewasa'];
export function actionAllowed(id, bandId) {
  const a = ACTIONS[id];
  if (!a) return false;
  if (a.minBand && BAND_ORDER.indexOf(bandId) < BAND_ORDER.indexOf(a.minBand)) return false;
  return true;
}

/** Pilih aksi otonom terbaik untuk kebutuhan terendah (skill game-ai: utility sederhana). */
export function chooseAutonomous(needs, interactables, pos, bandId) {
  let best = null;
  for (const it of interactables) {
    if (it.rabbitHole) continue;
    for (const id of it.actions ?? []) {
      const a = ACTIONS[id];
      if (!a || a.special || !a.effects || !actionAllowed(id, bandId)) continue;
      let gain = 0;
      for (const [k, v] of Object.entries(a.effects)) {
        const need = needs[k] ?? 100;
        if (v > 0) gain += Math.min(v, 100 - need) * (1.6 - need / 100) ** 2;
      }
      const dist = Math.hypot(it.spot[0] - pos.x, it.spot[1] - pos.z);
      const score = gain / (1 + dist * 0.05);
      if (!best || score > best.score) best = { it, id, score };
    }
  }
  return best && best.score > 8 ? best : null;
}
