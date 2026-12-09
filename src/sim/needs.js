// Kebutuhan karakter (PDF: lapar, ngantuk, kotor, bosan, sosial).
export const NEED_KEYS = ['lapar', 'energi', 'bersih', 'senang', 'sosial'];
export const NEED_INFO = {
  lapar: { icon: '🍽️', label: 'Kenyang', low: 'Lapar' },
  energi: { icon: '⚡', label: 'Energi', low: 'Ngantuk' },
  bersih: { icon: '🧼', label: 'Bersih', low: 'Kotor' },
  senang: { icon: '🎈', label: 'Senang', low: 'Bosan' },
  sosial: { icon: '💬', label: 'Sosial', low: 'Kesepian' },
};

// Penurunan per menit nyata (sengaja lembut; satu sesi 20–40 menit terasa satu hari).
const DECAY = { lapar: 2.4, energi: 1.6, bersih: 1.3, senang: 2.2, sosial: 1.5 };

export function decayNeeds(needs, dtSeconds, { night = false, gentle = false } = {}) {
  const out = { ...needs };
  const k = (dtSeconds / 60) * (gentle ? 0.75 : 1);
  for (const key of NEED_KEYS) {
    const extra = key === 'energi' && night ? 2.2 : 1;
    out[key] = clamp(out[key] - DECAY[key] * extra * k);
  }
  return out;
}

export function applyEffects(needs, effects, fraction = 1) {
  const out = { ...needs };
  for (const [k, v] of Object.entries(effects ?? {})) {
    if (k in out) out[k] = clamp(out[k] + v * fraction);
  }
  return out;
}

export function mood(needs) {
  const vals = NEED_KEYS.map((k) => needs[k]);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const min = Math.min(...vals);
  const score = avg * 0.6 + min * 0.4;
  if (score > 75) return { score, emoji: '😄', label: 'Senang sekali' };
  if (score > 55) return { score, emoji: '🙂', label: 'Baik' };
  if (score > 35) return { score, emoji: '😐', label: 'Biasa' };
  return { score, emoji: '🥺', label: 'Butuh perhatian' };
}

export function lowestNeed(needs) {
  return NEED_KEYS.reduce((a, b) => (needs[a] <= needs[b] ? a : b));
}

const clamp = (v) => Math.max(0, Math.min(100, v));
