// Ekonomi: dompet per profil + dana keluarga, celengan, diskon, cicilan (PDF "Ekonomi").
import { rulesFor } from './age.js';

// Bayaran per aktivitas per kelompok usia (tabel PDF).
export const PAY = {
  kecil: { outfitMatch: 5, math: 1, word: 1, move: 5, daily: 5 },
  anak: { outfitMatch: 10, math: 3, word: 3, writing: 10, move: 10, daily: 15 },
  remaja: { outfitMatch: 15, math: 6, word: 5, writing: 30, move: 15, daily: 30 },
  dewasa: { outfitMatch: 15, math: 8, word: 5, writing: 30, move: 15, daily: 30 },
};

export function payFor(bandId, kind, { combo = 1, overtime = false, careerLevel = 1 } = {}) {
  const base = PAY[bandId]?.[kind] ?? 0;
  const careerMult = bandId === 'kecil' ? 1 : 1 + (careerLevel - 1) * 0.15;
  const comboMult = bandId === 'kecil' ? 1 : Math.min(5, Math.max(1, combo));
  return Math.round(base * careerMult * comboMult * (overtime ? 1.5 : 1));
}

/** Diskon bertingkat: dihitung berurutan, bukan dijumlah. */
export function stackedDiscount(price, ...percents) {
  return Math.round(percents.reduce((p, d) => p * (1 - d / 100), price) * 100) / 100;
}

/** Rencana cicilan bunga sederhana. */
export function installmentPlan(price, ratePct, count) {
  const total = Math.round(price * (1 + ratePct / 100));
  const per = Math.ceil(total / count);
  return { total, per, count, interest: total - price };
}

export function canAfford(wallet, price) { return wallet >= price; }

/**
 * Beli barang. source: 'dompet' | 'keluarga' | 'celengan' | 'cicilan'.
 * Mengembalikan { ok, profile, family, reason }. Tidak mengubah input.
 */
export function purchase({ profile, family, item, source = 'dompet', discountPct = 0, plan = null }) {
  const rules = rulesFor(profile.age);
  const price = rules.showDiscounts && discountPct ? stackedDiscount(item.price, discountPct) : item.price;
  const p = { ...profile, owned: [...profile.owned] };
  const f = { ...family, loans: [...(family.loans ?? [])], ownedBig: [...(family.ownedBig ?? [])] };
  if (source === 'cicilan') {
    if (!rules.allowInstallments) return { ok: false, reason: 'Cicilan hanya untuk profil 13+.' };
    const pl = plan ?? installmentPlan(price, 10, 5);
    if (p.wallet < pl.per) return { ok: false, reason: 'Koin belum cukup untuk cicilan pertama.' };
    p.wallet -= pl.per;
    f.loans.push({ item: item.id, owner: p.id, per: pl.per, left: pl.count - 1 });
  } else if (source === 'keluarga') {
    if ((f.fund ?? 0) < price) return { ok: false, reason: 'Dana rumah keluarga belum cukup.' };
    f.fund -= price;
  } else if (source === 'celengan') {
    const saved = p.celengan?.saved ?? 0;
    if (saved < price) return { ok: false, reason: 'Celengan belum penuh.' };
    p.celengan = { goal: null, saved: saved - price };
  } else {
    if (p.wallet < price) return { ok: false, reason: 'Koin belum cukup.' };
    p.wallet = Math.round((p.wallet - price) * 100) / 100;
  }
  if (item.slot || item.size) p.owned.push(item.id);
  else f.ownedBig.push(item.id);
  return { ok: true, profile: p, family: f, price };
}

/** Pindahkan koin ke celengan atau dana keluarga. */
export function transfer(profile, family, amount, to) {
  if (amount <= 0 || profile.wallet < amount) return null;
  const p = { ...profile, wallet: profile.wallet - amount };
  const f = { ...family };
  if (to === 'celengan') p.celengan = { goal: profile.celengan?.goal ?? null, saved: (profile.celengan?.saved ?? 0) + amount };
  else f.fund = (family.fund ?? 0) + amount;
  return { profile: p, family: f };
}

/** Jalankan satu hari ekonomi: cicilan ditagih, usaha memberi pemasukan pasif. */
export function newDay(family, profiles, catalogBig) {
  const f = { ...family, loans: [] };
  const ps = profiles.map((p) => ({ ...p }));
  for (const loan of family.loans ?? []) {
    const owner = ps.find((p) => p.id === loan.owner);
    if (owner && owner.wallet >= loan.per) {
      owner.wallet -= loan.per;
      if (loan.left - 1 > 0) f.loans.push({ ...loan, left: loan.left - 1 });
    } else {
      f.loans.push({ ...loan, late: (loan.late ?? 0) + 1 });
    }
  }
  for (const id of family.ownedBig ?? []) {
    const it = catalogBig.find((b) => b.id === id);
    if (it?.passivePerDay) f.fund = (f.fund ?? 0) + it.passivePerDay;
  }
  return { family: f, profiles: ps };
}
