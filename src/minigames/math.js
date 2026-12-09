// 8 mini game matematika adaptif (PDF Fase 1 kriteria 4: dari hitung 1–5 sampai cicilan).
// Tiap generator menerima (level 1..10, rng) dan mengembalikan soal data murni.
// UI (src/ui/minigame.js) yang menggambar; logika ini diuji di tests/unit.

const FRUITS = ['🍎', '🍌', '🍊', '🍓', '🍇', '🥕', '🔘', '🐟'];
const FRUIT_NAMES = { '🍎': 'apel', '🍌': 'pisang', '🍊': 'jeruk', '🍓': 'stroberi', '🍇': 'anggur', '🥕': 'wortel', '🔘': 'kancing', '🐟': 'ikan' };
const PATTERN_SETS = [['⭐', '🌙'], ['🔴', '🔵'], ['👟', '🧦'], ['⭐', '🌙', '☀️'], ['🟥', '🟨', '🟩'], ['🐱', '🐶', '🐶']];

export const rupiah = (n) => n.toLocaleString('id-ID');

function choicesAround(rng, answer, count = 3, { min = 0, step = 1, spread = 3 } = {}) {
  const set = new Set([answer]);
  let guard = 0;
  while (set.size < count && guard++ < 100) {
    const delta = rng.int(1, spread) * step * (rng() < 0.5 ? -1 : 1);
    const v = Math.round((answer + delta) * 100) / 100;
    if (v >= min && v !== answer) set.add(v);
  }
  let v = answer + step;
  while (set.size < count) { set.add(v); v += step; }
  return rng.shuffle([...set]).map((value) => ({ label: String(value), value }));
}

export const GAMES = {
  hitung: {
    id: 'hitung', title: 'Hitung Benda', icon: '🍎', bands: ['kecil', 'anak'],
    make(level, rng) {
      const max = level <= 1 ? 5 : level <= 3 ? 10 : 20;
      const item = rng.pick(FRUITS);
      if (level >= 4) {
        const a = rng.int(1, Math.min(9, max / 2)), b = rng.int(1, Math.min(9, max / 2));
        return {
          prompt: `${a} ${FRUIT_NAMES[item]} ditambah ${b} ${FRUIT_NAMES[item]}. Jadi berapa?`,
          visual: { kind: 'groups', groups: [Array(a).fill(item), Array(b).fill(item)] },
          input: 'choices', answer: a + b, choices: choicesAround(rng, a + b, 3, { min: 1 }),
          hint: 'Hitung semuanya satu per satu.',
        };
      }
      const n = rng.int(1, max);
      return {
        prompt: `Ada berapa ${FRUIT_NAMES[item]}?`,
        visual: { kind: 'items', items: Array(n).fill(item) },
        input: 'choices', answer: n, choices: choicesAround(rng, n, 3, { min: 1, spread: 2 }),
        hint: 'Sentuh satu per satu sambil berhitung.',
      };
    },
  },

  pola: {
    id: 'pola', title: 'Lanjutkan Pola', icon: '⭐', bands: ['kecil', 'anak'],
    make(level, rng) {
      const set = PATTERN_SETS[Math.min(PATTERN_SETS.length - 1, rng.int(0, Math.min(5, level + 1)))];
      const len = set.length * (level <= 2 ? 2 : 3);
      const seq = Array.from({ length: len }, (_, i) => set[i % set.length]);
      const hideAt = len - 1;
      const answer = seq[hideAt];
      const shown = seq.map((s, i) => (i === hideAt ? '❓' : s));
      const opts = rng.shuffle([...new Set([...set, rng.pick(['🟣', '🍀', '❤️'])])]).slice(0, 3);
      if (!opts.includes(answer)) opts[0] = answer;
      return {
        prompt: 'Apa yang datang berikutnya?',
        visual: { kind: 'pattern', seq: shown },
        input: 'choices', answer, choices: rng.shuffle(opts).map((o) => ({ label: o, value: o })),
        hint: 'Ucapkan polanya keras-keras: bintang, bulan, bintang…',
      };
    },
  },

  koinPas: {
    id: 'koinPas', title: 'Bayar Koin Pas', icon: '🪙', bands: ['kecil', 'anak'],
    make(level, rng) {
      const price = level <= 1 ? rng.int(1, 5) : level <= 3 ? rng.int(3, 10) : rng.int(8, 25);
      const coins = level <= 1 ? [1] : level <= 3 ? [1, 2] : [1, 2, 5];
      const item = rng.pick(['🧢', '👕', '👟', '🎈', '🧸', '🍦']);
      return {
        prompt: `Harganya ${price} koin. Seret koin sampai pas!`,
        visual: { kind: 'price', item, price },
        input: 'coins', coins, answer: price,
        hint: `Hitung koin di nampan sampai ${price}.`,
      };
    },
  },

  kasir: {
    id: 'kasir', title: 'Kasir: Total & Kembalian', icon: '🧾', bands: ['anak', 'remaja', 'dewasa'],
    make(level, rng) {
      const count = level <= 3 ? 2 : 3;
      const unit = level <= 4 ? 1 : 500;
      const lines = Array.from({ length: count }, () => {
        const name = rng.pick(['Roti', 'Susu', 'Telur', 'Apel', 'Teh', 'Kue', 'Pensil', 'Buku']);
        return { name, price: rng.int(level <= 3 ? 1 : 2, level <= 3 ? 9 : 20) * unit };
      });
      const total = lines.reduce((s, l) => s + l.price, 0);
      const round = level <= 4 ? 10 : 5000;
      const paid = Math.ceil((total + 1) / round) * round;
      const askTotal = level <= 2;
      const answer = askTotal ? total : paid - total;
      return {
        prompt: askTotal ? 'Berapa total belanjaannya?' : `Pembeli membayar ${rupiah(paid)}. Berapa kembaliannya?`,
        visual: { kind: 'receipt', lines, paid: askTotal ? null : paid },
        input: level <= 3 ? 'choices' : 'number', answer,
        choices: choicesAround(rng, answer, 3, { min: 0, step: unit }),
        hint: askTotal ? 'Jumlahkan harga satu per satu.' : 'Kembalian = uang dibayar − total.',
      };
    },
  },

  bangunan: {
    id: 'bangunan', title: 'Tukang Bangunan: Luas & Keliling', icon: '🧱', bands: ['anak', 'remaja', 'dewasa'],
    make(level, rng) {
      const w = rng.int(2, level <= 3 ? 6 : 12), h = rng.int(2, level <= 3 ? 6 : 10);
      const ask = level <= 2 ? 'keliling' : rng.pick(['luas', 'keliling', level >= 6 ? 'lantai' : 'luas']);
      if (ask === 'lantai') {
        const tile = rng.pick([1, 4]);
        const answer = Math.ceil((w * h) / tile);
        return {
          prompt: `Lantai ${w} m × ${h} m. Satu kotak keramik menutup ${tile} m². Butuh berapa keramik?`,
          visual: { kind: 'rect', w, h }, input: 'number', answer,
          choices: choicesAround(rng, answer), hint: 'Luas dulu (p × l), lalu bagi dengan luas keramik.',
        };
      }
      const answer = ask === 'luas' ? w * h : 2 * (w + h);
      return {
        prompt: ask === 'luas' ? `Kamar ${w} m × ${h} m. Berapa luasnya (m²)?` : `Pagar keliling taman ${w} m × ${h} m. Berapa meter pagarnya?`,
        visual: { kind: 'rect', w, h }, input: level <= 3 ? 'choices' : 'number', answer,
        choices: choicesAround(rng, answer, 3, { min: 1, spread: 4 }),
        hint: ask === 'luas' ? 'Luas = panjang × lebar.' : 'Keliling = 2 × (panjang + lebar).',
      };
    },
  },

  koki: {
    id: 'koki', title: 'Koki: Takaran Resep', icon: '🍳', bands: ['kecil', 'anak', 'remaja', 'dewasa'],
    make(level, rng) {
      if (level <= 2) {
        const n = rng.int(1, level === 1 ? 3 : 5);
        return {
          prompt: `Resep butuh ${n} telur. Ambil berapa telur?`,
          visual: { kind: 'items', items: Array(n).fill('🥚') },
          input: 'choices', answer: n, choices: choicesAround(rng, n, 3, { min: 1, spread: 2 }),
          hint: 'Lihat gambar telurnya dan hitung.',
        };
      }
      const base = rng.pick([2, 4]);
      const target = base * rng.int(2, 5) / (level >= 6 && rng() < 0.5 ? 2 : 1);
      const per = rng.int(1, 4) * (level >= 5 ? rng.pick([1, 50, 100]) : 1);
      const answer = Math.round((per * target / base) * 100) / 100;
      const unit = per >= 50 ? 'gram tepung' : 'telur';
      return {
        prompt: `Resep ${base} porsi butuh ${per} ${unit}. Untuk ${target} porsi butuh berapa?`,
        visual: { kind: 'recipe', base, target, per, unit },
        input: level <= 4 ? 'choices' : 'number', answer,
        choices: choicesAround(rng, answer, 3, { min: 1, step: per >= 50 ? 50 : 1 }),
        hint: `Bagi dengan ${base}, lalu kali ${target}.`,
      };
    },
  },

  diskon: {
    id: 'diskon', title: 'Diskon Bertingkat', icon: '🏷️', bands: ['remaja', 'dewasa'],
    make(level, rng) {
      const price = rng.int(4, 40) * 10;
      const d1 = rng.pick([10, 20, 25, 30, 50]);
      const stacked = level >= 7;
      const d2 = stacked ? rng.pick([10, 20]) : 0;
      const answer = Math.round(price * (1 - d1 / 100) * (1 - d2 / 100) * 100) / 100;
      return {
        prompt: stacked
          ? `Baju ${price} koin, diskon ${d1}% lalu tambahan ${d2}%. Harga akhirnya?`
          : `Baju ${price} koin, diskon ${d1}%. Harga akhirnya?`,
        visual: { kind: 'tag', price, d1, d2 },
        input: 'number', answer,
        choices: [answer, Math.round(price * (1 - (d1 + d2) / 100) * 100) / 100, price - d1].map((v) => ({ label: String(v), value: v })),
        hint: stacked ? 'Diskon kedua dihitung dari harga setelah diskon pertama, bukan dijumlah.' : 'Harga × (100 − diskon) ÷ 100.',
      };
    },
  },

  bank: {
    id: 'bank', title: 'Pegawai Bank: Bunga & Cicilan', icon: '🏦', bands: ['remaja', 'dewasa'],
    make(level, rng) {
      if (level <= 8 || rng() < 0.5) {
        const p = rng.int(1, 20) * 100, r = rng.pick([2, 5, 10]), t = rng.int(1, 3);
        const answer = p * r / 100 * t;
        return {
          prompt: `Tabungan ${p} koin, bunga ${r}% per tahun (bunga sederhana). Bunga setelah ${t} tahun?`,
          visual: { kind: 'bank', p, r, t }, input: 'number', answer,
          choices: choicesAround(rng, answer, 3, { min: 0, step: p * r / 100 }),
          hint: 'Bunga = pokok × persen × tahun.',
        };
      }
      const p = rng.pick([300, 600, 1200, 1500]), r = rng.pick([10, 20]), n = rng.pick([3, 6, 12]);
      const answer = Math.round((p * (1 + r / 100)) / n * 100) / 100;
      return {
        prompt: `Mobil ${p} koin dicicil ${n} kali, bunga total ${r}%. Cicilan per kali?`,
        visual: { kind: 'bank', p, r, n }, input: 'number', answer,
        choices: choicesAround(rng, answer, 3, { min: 1, step: 5 }),
        hint: 'Total = harga × (1 + bunga). Lalu bagi jumlah cicilan.',
      };
    },
  },
};

export function makeQuestion(gameId, level, rng) {
  const g = GAMES[gameId];
  if (!g) throw new Error(`Mini game tidak dikenal: ${gameId}`);
  const lv = Math.max(1, Math.min(10, Math.round(level)));
  return { game: gameId, level: lv, ...g.make(lv, rng) };
}

export function isCorrect(question, value) {
  if (typeof question.answer === 'number') {
    const v = typeof value === 'string'
      ? Number(value.includes(',') ? value.replace(/\./g, '').replace(',', '.') : value)
      : Number(value);
    return Math.abs(v - question.answer) < 0.011;
  }
  return value === question.answer;
}

export function gamesForBand(bandId) {
  return Object.values(GAMES).filter((g) => g.bands.includes(bandId));
}
