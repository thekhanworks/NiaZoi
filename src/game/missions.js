// Misi harian (PDF: anak 3 hitungan + 1 gerak; dewasa 5 soal + gerak).
export const WEATHER = {
  cerah: { id: 'cerah', icon: '☀️', label: 'Cerah', theme: 'santai' },
  hujan: { id: 'hujan', icon: '🌧️', label: 'Hujan', theme: 'hujan' },
  dingin: { id: 'dingin', icon: '🌬️', label: 'Dingin berangin', theme: 'dingin' },
  pesta: { id: 'pesta', icon: '🎉', label: 'Ada pesta ulang tahun', theme: 'pesta' },
};

export function pickWeather(rng) {
  const r = rng();
  if (r < 0.5) return 'cerah';
  if (r < 0.75) return 'hujan';
  if (r < 0.9) return 'dingin';
  return 'pesta';
}

const M = (id, icon, label, speak, extra = {}) => ({ id, icon, label, speak, done: false, progress: 0, goal: 1, ...extra });

export function dailyMissions(bandId, weatherId) {
  const w = WEATHER[weatherId] ?? WEATHER.cerah;
  const outfit = M('baju_tema', '👕', `Pakai baju untuk hari ${w.label.toLowerCase()}`, `Hari ini ${w.label}. Ayo pilih baju yang cocok di lemari!`, { theme: w.theme });
  const common = [
    M('mandi', '🚿', 'Mandi', 'Ayo mandi supaya bersih dan wangi.'),
    M('sarapan', '🥣', 'Makan', 'Ayo makan di dapur.'),
    outfit,
  ];
  if (bandId === 'kecil') {
    return [
      ...common,
      M('hitung', '🔢', 'Main hitung 3 kali', 'Ayo berhitung tiga kali di sekolah.', { goal: 3 }),
      M('taman', '🌳', 'Main ayunan di taman', 'Ayo ke taman main ayunan!'),
      M('gerak', '🤸', 'Senam 1 kali', 'Ayo senam! Klik dirimu sendiri, lalu pilih senam.'),
      M('tidur', '🛏️', 'Pakai piyama lalu tidur', 'Kalau sudah malam, pakai piyama lalu tidur ya.'),
    ];
  }
  return [
    ...common,
    M('kerja', '💼', bandId === 'anak' ? 'Selesaikan 1 sesi sekolah/kerja' : 'Selesaikan 5 soal kerja', 'Pergi ke sekolah atau kantor.', { goal: bandId === 'anak' ? 1 : 5 }),
    M('ngobrol', '💬', 'Ngobrol dengan tetangga', 'Sapa tetanggamu.'),
    M('gerak', '🤸', 'Bergerak: senam 1 sesi', 'Klik dirimu sendiri, lalu pilih senam.'),
    M('tidur', '🛏️', 'Tidur tepat waktu', 'Tidur sebelum terlalu malam.'),
  ];
}

/** Tandai kemajuan misi. Mengembalikan { missions, completed: [misi yang baru selesai] }. */
export function progressMission(missions, id, amount = 1) {
  const completed = [];
  const out = missions.map((m) => {
    if (m.id !== id || m.done) return m;
    const progress = Math.min(m.goal, m.progress + amount);
    const done = progress >= m.goal;
    const n = { ...m, progress, done };
    if (done) completed.push(n);
    return n;
  });
  return { missions: out, completed };
}

export const allDone = (missions) => missions.length > 0 && missions.every((m) => m.done);
