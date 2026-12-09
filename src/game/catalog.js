// Katalog barang (PDF: "Ekonomi: koin, harga, unlock"). Harga = usulan awal untuk playtest.
// Baju dirender oleh shader region di src/char/character.js (satu kerangka bersama untuk semua).

// pattern: 0 polos, 1 garis, 2 polkadot, 3 kotak-kotak, 4 bintang
// sleeve: 0 tanpa lengan, 1 pendek, 2 panjang. length (bawahan): 0 pendek, 1 selutut, 2 panjang
const top = (id, name, color, color2, pattern, sleeve, tags, price, extra = {}) =>
  ({ id, name, slot: 'atasan', color, color2, pattern, sleeve, tags, price, ...extra });
const bottom = (id, name, color, color2, pattern, length, tags, price, extra = {}) =>
  ({ id, name, slot: 'bawahan', color, color2, pattern, length, tags, price, ...extra });
const shoes = (id, name, color, tags, price, extra = {}) => ({ id, name, slot: 'sepatu', color, tags, price, ...extra });
const hat = (id, name, color, style, tags, price, extra = {}) => ({ id, name, slot: 'topi', color, style, tags, price, ...extra });

export const CLOTHES = [
  // Atasan
  top('kaus_merah', 'Kaus merah', '#c8362f', '#ffffff', 0, 1, ['santai', 'main'], 2, { starter: true }),
  top('kaus_garis', 'Kaus garis biru', '#2f5fa8', '#f2f2f2', 1, 1, ['santai', 'main', 'pantai'], 3, { starter: true }),
  top('kaus_bintang', 'Kaus bintang', '#29305a', '#f4d35e', 4, 1, ['santai', 'main', 'pesta'], 4),
  top('kaus_polka', 'Kaus polkadot', '#f28fad', '#ffffff', 2, 1, ['santai', 'main'], 3),
  top('kemeja_kotak', 'Kemeja kotak', '#7a2e2e', '#2d2d2d', 3, 2, ['santai', 'dingin'], 6),
  top('seragam_sd', 'Seragam sekolah', '#f4f4f0', '#f4f4f0', 0, 1, ['sekolah'], 5, { starter: true }),
  top('kemeja_kantor', 'Kemeja kantor', '#dfe8f2', '#dfe8f2', 0, 2, ['kerja'], 8),
  top('jas_kerja', 'Jas kerja', '#2b2f3a', '#2b2f3a', 0, 2, ['kerja', 'pesta', 'dingin'], 25),
  top('gaun_pesta', 'Gaun pesta', '#8e3b8c', '#f6c1f5', 2, 0, ['pesta'], 20, { dress: true }),
  top('kaus_olahraga', 'Kaus olahraga', '#22a06b', '#ffffff', 1, 0, ['olahraga'], 5, { unlock: { senam: 3 } }),
  top('jaket_hujan', 'Jas hujan kuning', '#f2c230', '#f2c230', 0, 2, ['hujan', 'dingin'], 8),
  top('sweter', 'Sweter rajut', '#a65e2e', '#e8d3b0', 1, 2, ['dingin', 'santai'], 9),
  top('piyama_atas', 'Piyama bulan', '#5368a8', '#f6e27a', 4, 2, ['tidur'], 4, { starter: true }),
  top('jas_dokter', 'Jas dokter', '#fafafa', '#9fd3e6', 0, 2, ['kerja', 'dokter'], 15),
  top('celemek', 'Celemek koki', '#ffffff', '#d64545', 3, 1, ['masak', 'kerja'], 6),
  top('baju_renang', 'Baju renang', '#1aa3c7', '#ffe066', 1, 0, ['pantai'], 6),
  top('kebaya', 'Kebaya', '#c94f6d', '#f2d0a4', 2, 2, ['pesta', 'tradisional'], 30),
  top('kaus_ultah', 'Kaus ulang tahun', '#ff9f1c', '#2ec4b6', 2, 1, ['pesta', 'ulangtahun'], 7),
  // Bawahan
  bottom('celana_jeans', 'Celana jeans', '#2e4a7a', '#24395f', 0, 2, ['santai', 'main', 'dingin'], 5, { starter: true }),
  bottom('celana_pendek', 'Celana pendek', '#8a6d4b', '#8a6d4b', 0, 0, ['santai', 'main', 'pantai', 'olahraga'], 3, { starter: true }),
  bottom('rok_merah', 'Rok merah', '#c8362f', '#c8362f', 0, 1, ['sekolah', 'santai'], 4, { skirt: true, starter: true }),
  bottom('celana_kantor', 'Celana kantor', '#30343f', '#30343f', 0, 2, ['kerja'], 8),
  bottom('training', 'Celana training', '#1f6f50', '#ffffff', 1, 2, ['olahraga'], 5, { unlock: { senam: 3 } }),
  bottom('piyama_bawah', 'Celana piyama', '#5368a8', '#f6e27a', 4, 2, ['tidur'], 3, { starter: true }),
  bottom('rok_kotak', 'Rok kotak', '#3d5a40', '#d9c27e', 3, 1, ['sekolah', 'pesta'], 6, { skirt: true }),
  bottom('batik', 'Kain batik', '#6b3f1d', '#d9a55b', 2, 2, ['tradisional', 'pesta'], 12, { skirt: true }),
  // Sepatu
  shoes('sneakers', 'Sepatu kets', '#f5f5f5', ['santai', 'main', 'olahraga', 'sekolah'], 4, { starter: true }),
  shoes('sepatu_bot', 'Sepatu bot hujan', '#e2b21f', ['hujan'], 5),
  shoes('pantofel', 'Pantofel', '#1c1c1c', ['kerja', 'pesta'], 9),
  shoes('sandal', 'Sandal jepit', '#3fa7d6', ['pantai', 'santai', 'tidur'], 2, { starter: true }),
  shoes('sepatu_pesta', 'Sepatu pesta', '#c0a2e0', ['pesta'], 8),
  // Topi
  hat('tanpa_topi', 'Tanpa topi', '#000000', 'none', ['santai', 'kerja', 'sekolah', 'pesta', 'tidur'], 0, { starter: true }),
  hat('topi_baseball', 'Topi baseball', '#d64545', 'cap', ['main', 'olahraga', 'pantai'], 3, { starter: true }),
  hat('topi_pantai', 'Topi pantai', '#e9d8a6', 'sun', ['pantai'], 5),
  hat('kupluk', 'Kupluk hangat', '#4a6fa5', 'beanie', ['dingin'], 4),
  hat('topi_ultah', 'Topi ulang tahun', '#ff5d8f', 'party', ['pesta', 'ulangtahun'], 3),
  hat('topi_koki', 'Topi koki', '#ffffff', 'chef', ['masak', 'kerja'], 6),
];

export const FURNITURE = [
  { id: 'sofa_hijau', name: 'Sofa beludru', icon: '🛋️', price: 60, size: [4, 2], kind: 'sofa', color: '#3e6b52', fun: 1 },
  { id: 'lampu_berdiri', name: 'Lampu berdiri', icon: '💡', price: 15, size: [1, 1], kind: 'lamp', color: '#e8d9b5' },
  { id: 'tanaman', name: 'Tanaman pot', icon: '🪴', price: 10, size: [1, 1], kind: 'plant', color: '#3b7d3a' },
  { id: 'rak_buku', name: 'Rak buku', icon: '📚', price: 40, size: [3, 1], kind: 'bookshelf', color: '#7a5233', fun: 1 },
  { id: 'kotak_mainan', name: 'Kotak mainan', icon: '🧸', price: 25, size: [2, 1], kind: 'toybox', color: '#e07a5f', fun: 1 },
  { id: 'karpet', name: 'Karpet bundar', icon: '🟠', price: 20, size: [4, 4], kind: 'rug', color: '#c98b5a', walkable: true },
  { id: 'meja_belajar', name: 'Meja belajar', icon: '✏️', price: 35, size: [3, 2], kind: 'desk', color: '#a47148' },
  { id: 'piano', name: 'Piano', icon: '🎹', price: 150, size: [3, 2], kind: 'piano', color: '#1b1b1b', fun: 1 },
  { id: 'akuarium', name: 'Akuarium', icon: '🐠', price: 80, size: [2, 1], kind: 'aquarium', color: '#4cc9f0', fun: 1 },
];

export const BIG_ITEMS = [
  { id: 'kucing', name: 'Anak kucing', icon: '🐱', price: 60, pay: 'celengan', kind: 'pet' },
  { id: 'sepeda', name: 'Sepeda', icon: '🚲', price: 100, pay: 'celengan', kind: 'bike' },
  { id: 'kamar_tambahan', name: 'Kamar tambahan', icon: '🛏️', price: 200, pay: 'keluarga', kind: 'room' },
  { id: 'mobil_keluarga', name: 'Mobil keluarga', icon: '🚗', price: 300, pay: 'cicilan13', kind: 'car' },
  { id: 'mobil_sport', name: 'Mobil sport', icon: '🏎️', price: 1500, pay: 'cicilanBunga', kind: 'car', needsMathLevel: 8 },
  { id: 'kolam', name: 'Rumah besar + kolam', icon: '🏊', price: 3000, pay: 'keluarga', kind: 'pool' },
  { id: 'kafe', name: 'Kafe keluarga', icon: '☕', price: 2000, pay: 'investasi', kind: 'business', passivePerDay: 40 },
];

export const clothesBySlot = (slot) => CLOTHES.filter((c) => c.slot === slot);
export const clothById = (id) => CLOTHES.find((c) => c.id === id);
export const starterClothes = () => CLOTHES.filter((c) => c.starter).map((c) => c.id);

export const DEFAULT_OUTFIT = { atasan: 'kaus_merah', bawahan: 'celana_jeans', sepatu: 'sneakers', topi: 'tanpa_topi' };
export const PAJAMAS = { atasan: 'piyama_atas', bawahan: 'piyama_bawah', sepatu: 'sandal', topi: 'tanpa_topi' };

/** Skor kecocokan baju dengan tema misi: 0..1. */
export function outfitMatch(outfit, theme) {
  const slots = ['atasan', 'bawahan', 'sepatu'];
  let hit = 0;
  for (const s of slots) {
    const c = clothById(outfit[s]);
    if (c && c.tags.includes(theme)) hit++;
  }
  const h = clothById(outfit.topi);
  const hatBonus = h && h.style !== 'none' && h.tags.includes(theme) ? 0.15 : 0;
  return Math.min(1, hit / slots.length + hatBonus);
}
