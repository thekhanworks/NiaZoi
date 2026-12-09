// Profil usia (PDF: "Pemain dan profil usia" + "Keamanan, privasi, dan audiens campuran").
// Usia yang belum jelas selalu diperlakukan sebagai anak.

export const BANDS = {
  kecil: { id: 'kecil', label: 'Anak kecil (3–6)', min: 3, max: 6, reads: false },
  anak: { id: 'anak', label: 'Anak (7–12)', min: 7, max: 12, reads: true },
  remaja: { id: 'remaja', label: 'Remaja (13–17)', min: 13, max: 17, reads: true },
  dewasa: { id: 'dewasa', label: 'Dewasa (18+)', min: 18, max: 200, reads: true },
};

export function ageFromBirthYear(birthYear, now = new Date()) {
  if (!Number.isFinite(birthYear)) return null;
  const age = now.getFullYear() - birthYear;
  return age >= 0 && age < 120 ? age : null;
}

export function bandForAge(age) {
  if (!Number.isFinite(age) || age < 7) return BANDS.kecil; // tidak jelas → anak kecil
  if (age <= 12) return BANDS.anak;
  if (age <= 17) return BANDS.remaja;
  return BANDS.dewasa;
}

/** Aturan yang berlaku untuk satu profil. */
export function rulesFor(age) {
  const band = bandForAge(age);
  const child = band.id === 'kecil' || band.id === 'anak';
  return {
    band: band.id,
    under13: child,
    noFailWords: band.id === 'kecil',
    voiceFirst: !band.reads,
    timeLimitRequired: child,
    defaultDailyMinutes: band.id === 'kecil' ? 45 : band.id === 'anak' ? 60 : 0,
    showDiscounts: band.id === 'remaja' || band.id === 'dewasa',
    allowInstallments: band.id === 'remaja' || band.id === 'dewasa',
    allowOvertime: band.id === 'remaja' || band.id === 'dewasa',
    romance: band.id === 'dewasa',
    leaderboardRanks: band.id === 'remaja' || band.id === 'dewasa',
  };
}

/** Skala tubuh per usia, dipakai oleh pembuat karakter (satu kerangka bersama). */
export function bodyScaleFor(age) {
  const band = bandForAge(age);
  switch (band.id) {
    case 'kecil': return { height: 0.58, head: 1.32 };
    case 'anak': return { height: 0.76, head: 1.15 };
    case 'remaja': return { height: 0.93, head: 1.03 };
    default: return { height: age >= 65 ? 0.96 : 1.0, head: 1.0 };
  }
}
