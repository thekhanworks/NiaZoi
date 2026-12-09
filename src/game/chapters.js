// Bab cerita (PDF F1: "minimal 3 bab cerita", "misi baju bertema per bab": pantai, ulang tahun,
// dokter, kantor, wawancara kerja). Logika murni: tanpa DOM, mudah diuji.
//
// Tiap langkah menunggu satu "event" dari game:
//   act:<aksi>            aksi selesai, misal act:mandi
//   act:<aksi>@<npc>      aksi sosial dengan NPC tertentu, misal act:ngobrol@dimas
//   outfit:<tema>         baju yang dipakai cocok dengan tema
//   buy | work | senam | story | story@<npc>
// `on` boleh berupa daftar: langkah selesai bila salah satu event cocok.

const S = (icon, label, speak, on, guide = null) => ({ icon, label, speak, on: [].concat(on), guide });

export const CHAPTERS = [
  {
    id: 'hari_pertama',
    title: 'Hari Pertama di Kota Kecil',
    icon: '🏡',
    intro: [
      ['🏡', 'Selamat datang di Kota Kecil! Ini rumah barumu.'],
      ['🗺️', 'Di kota ada toko, sekolah, bank, taman, dan rumah Nenek.'],
      ['⭐', 'Ayo kita mulai hari pertama! Ikuti gambar di pojok kanan.'],
    ],
    steps: [
      S('🚿', 'Mandi dulu', 'Ayo mandi dulu supaya segar.', 'act:mandi', 'shower'),
      S('🥣', 'Makan', 'Sekarang makan di meja makan.', ['act:makan', 'act:camilan', 'cook'], 'table'),
      S('🎠', 'Main di taman', 'Ayo main ke taman! Ada ayunan dan bebek.', ['act:ayunan', 'act:perosotan', 'act:lihat_bebek'], 'swing'),
      S('👋', 'Sapa tetangga', 'Sapa tetanggamu. Klik orangnya, lalu pilih ngobrol.', ['act:ngobrol', 'act:peluk', 'act:dansa_bareng']),
    ],
    reward: { coins: 10, stars: 2 },
    outro: 'Hebat! Hari pertamamu seru sekali!',
  },
  {
    id: 'ulang_tahun',
    title: 'Pesta Ulang Tahun Dimas',
    icon: '🎂',
    gift: ['kaus_ultah', 'topi_ultah'],
    intro: [
      ['💌', 'Ada undangan! Dimas ulang tahun hari ini.'],
      ['🎁', 'Mama memberimu kaus dan topi ulang tahun. Ada di lemari.'],
      ['🎉', 'Pakai baju pesta, beli hadiah di toko, lalu temui Dimas di taman!'],
    ],
    steps: [
      S('🎉', 'Pakai baju pesta', 'Buka lemari, pakai kaus atau topi ulang tahun.', 'outfit:pesta', 'wardrobe'),
      S('🎁', 'Beli hadiah di toko', 'Pergi ke toko, beli satu hadiah untuk Dimas.', 'buy', 'shop'),
      S('🧒', 'Beri selamat ke Dimas', 'Cari Dimas di taman, lalu ngobrol atau peluk.', ['act:ngobrol@dimas', 'act:peluk@dimas', 'act:dansa_bareng@dimas'], 'npc:dimas'),
      S('💃', 'Dansa di pesta', 'Ayo berdansa! Klik dirimu sendiri, lalu pilih dansa.', ['act:dansa', 'act:dansa_bareng']),
    ],
    reward: { coins: 15, stars: 3 },
    outro: 'Dimas senang sekali dengan hadiahmu. Selamat ulang tahun, Dimas!',
  },
  {
    id: 'pantai',
    title: 'Siap Liburan ke Pantai',
    icon: '🏖️',
    gift: ['baju_renang', 'topi_pantai'],
    intro: [
      ['🏖️', 'Keluarga mau liburan ke pantai!'],
      ['🩱', 'Ada baju renang dan topi pantai baru di lemari.'],
      ['🤸', 'Sebelum berenang, kita pemanasan dulu ya.'],
    ],
    steps: [
      S('🤸', 'Senam pemanasan', 'Klik dirimu sendiri, lalu pilih senam.', ['senam', 'act:senam']),
      S('🩱', 'Pakai baju pantai', 'Buka lemari, pakai baju renang dan sandal.', 'outfit:pantai', 'wardrobe'),
      S('🦆', 'Lihat bebek di kolam', 'Ayo ke kolam di taman, lihat bebek berenang.', 'act:lihat_bebek', 'pond'),
      S('🪙', 'Cari uang saku', 'Pergi ke sekolah atau kantor untuk uang saku liburan.', 'work', 'work'),
    ],
    reward: { coins: 20, stars: 3 },
    outro: 'Byur! Liburan di pantai menyenangkan!',
  },
  {
    id: 'dokter',
    title: 'Dokter Cilik Menjenguk Nenek',
    icon: '🩺',
    gift: ['jas_dokter'],
    intro: [
      ['🤒', 'Nenek Ani sedang tidak enak badan.'],
      ['🥼', 'Kamu dapat jas dokter! Ayo jadi dokter cilik.'],
      ['🧼', 'Dokter selalu cuci tangan dulu sebelum memeriksa.'],
    ],
    steps: [
      S('🧼', 'Cuci tangan', 'Cuci tangan di wastafel kamar mandi.', 'act:cuci_tangan', 'sink'),
      S('🥼', 'Pakai jas dokter', 'Buka lemari, pakai jas dokter.', 'outfit:dokter', 'wardrobe'),
      S('👵', 'Jenguk Nenek', 'Pergi ke rumah Nenek. Ngobrol atau peluk Nenek.', ['act:ngobrol@nenek', 'act:peluk@nenek', 'story@nenek', 'act:kunjungi'], 'npc:nenek'),
      S('📚', 'Dengar dongeng Nenek', 'Nenek sudah sehat! Minta Nenek mendongeng.', ['story@nenek', 'story'], 'npc:nenek'),
    ],
    reward: { coins: 20, stars: 4 },
    outro: 'Nenek sudah sehat lagi. Terima kasih, dokter cilik!',
  },
  {
    id: 'wawancara',
    title: 'Wawancara Kerja',
    icon: '💼',
    minBand: 'remaja',
    gift: ['kemeja_kantor', 'celana_kantor'],
    intro: [
      ['📨', 'Pak Budi mengundangmu wawancara kerja di kantor.'],
      ['👔', 'Pakai baju kantor yang rapi. Ada di lemari.'],
      ['📊', 'Tunjukkan kemampuan berhitungmu, lalu atur gaji pertamamu di bank.'],
    ],
    steps: [
      S('👔', 'Pakai baju kantor', 'Buka lemari dan pakai baju kantor.', 'outfit:kerja', 'wardrobe'),
      S('🤝', 'Sapa Pak Budi', 'Temui Pak Budi di depan kantor.', ['act:ngobrol@budi', 'act:peluk@budi'], 'npc:budi'),
      S('📊', 'Ikut tes kerja', 'Masuk kantor dan selesaikan satu sesi kerja.', 'work', 'work'),
      S('🏦', 'Buka tabungan di bank', 'Pergi ke bank untuk menabung gaji pertama.', 'act:bank', 'bank'),
    ],
    reward: { coins: 60, stars: 5 },
    outro: 'Selamat, kamu diterima kerja! Gajimu naik.',
  },
];

const BAND_ORDER = ['kecil', 'anak', 'remaja', 'dewasa'];
const bandOk = (ch, bandId) => !ch.minBand || BAND_ORDER.indexOf(bandId) >= BAND_ORDER.indexOf(ch.minBand);

/** Bab yang tersedia untuk kelompok umur ini, urut. */
export const chaptersFor = (bandId) => CHAPTERS.filter((c) => bandOk(c, bandId));

export const newChapterState = () => ({ index: 0, done: [], started: false, finished: [] });

/** Bab aktif (atau null bila semua tamat). */
export function currentChapter(state, bandId) {
  const list = chaptersFor(bandId);
  return list[state?.index ?? 0] ?? null;
}

/** Langkah berikutnya yang belum selesai pada bab aktif (urut). */
export function currentStep(state, bandId) {
  const ch = currentChapter(state, bandId);
  if (!ch) return null;
  return ch.steps.find((_, i) => !state.done.includes(i)) ?? null;
}

/**
 * Proses satu event. Langkah boleh dikerjakan tidak berurutan (anak 4 tahun bebas bermain);
 * event apa pun yang cocok dengan langkah yang belum selesai dihitung.
 * Mengembalikan { state, stepDone: langkah|null, chapterDone: bab|null }.
 */
export function chapterEvent(state, bandId, ev) {
  const ch = currentChapter(state, bandId);
  if (!ch || !state.started) return { state, stepDone: null, chapterDone: null };
  const idx = ch.steps.findIndex((s, i) => !state.done.includes(i) && s.on.includes(ev));
  if (idx < 0) return { state, stepDone: null, chapterDone: null };
  const done = [...state.done, idx];
  const complete = done.length === ch.steps.length;
  return {
    state: { ...state, done },
    stepDone: ch.steps[idx],
    chapterDone: complete ? ch : null,
  };
}

/** Langkah ke bab berikutnya setelah hadiah diberikan. */
export function advanceChapter(state) {
  const cur = state.index ?? 0;
  return { index: cur + 1, done: [], started: false, finished: [...(state.finished ?? []), cur] };
}

/** Semua tema baju yang sedang ditunggu bab aktif (untuk cek setelah ganti baju). */
export function pendingOutfitThemes(state, bandId) {
  const ch = currentChapter(state, bandId);
  if (!ch || !state.started) return [];
  return ch.steps
    .filter((s, i) => !state.done.includes(i))
    .flatMap((s) => s.on.filter((e) => e.startsWith('outfit:')).map((e) => e.slice(7)));
}
