// Penyimpanan lokal berversi (skill save-systems: field versi, migrasi, data polos, cadangan).
// Semua data tetap di perangkat (PDF: privasi). Di app Mac (Electron) localStorage tersimpan di
// ~/Library/Application Support/Kota Kecilku.
import { initialSkill } from './adaptive.js';
import { ageFromBirthYear, bandForAge, rulesFor, bodyScaleFor } from './age.js';
import { DEFAULT_OUTFIT, starterClothes, FURNITURE } from './catalog.js';
import { GAMES } from '../minigames/math.js';
import { newChapterState } from './chapters.js';

export const SAVE_VERSION = 2;
const KEY = 'kotakecilku.save';

export const SKIN_TONES = ['#f6d7c3', '#eac0a0', '#d9a57e', '#c18a63', '#9c6644', '#7a4b2c', '#5a3520'];
export const HAIR_COLORS = ['#1b1210', '#3b2416', '#6b4423', '#a8743a', '#d9b26f', '#8c8c8c', '#b6462f'];
export const EYE_COLORS = ['#3a2516', '#5b3a1e', '#2f5d3a', '#355c8a', '#555555'];
export const HAIR_STYLES = ['pendek', 'panjang', 'kuncir', 'keriting', 'cepak', 'sanggul'];

let idCounter = 0;
export const newId = () => `p${Date.now().toString(36)}${(idCounter++).toString(36)}`;

export function makeProfile({ name, birthYear, appearance = {}, outfit = {} }) {
  const age = ageFromBirthYear(birthYear);
  const band = bandForAge(age).id;
  const rules = rulesFor(age);
  const body = bodyScaleFor(age);
  const skills = {};
  for (const g of Object.keys(GAMES)) skills[g] = initialSkill(band);
  return {
    id: newId(),
    name: name || 'Pemain',
    birthYear,
    age,
    appearance: {
      skin: SKIN_TONES[1], hairStyle: 'pendek', hairColor: HAIR_COLORS[1], eyeColor: EYE_COLORS[0],
      height: 1, build: 1, head: 1, ...appearance, bodyHeight: body.height, bodyHead: body.head,
    },
    outfit: { ...DEFAULT_OUTFIT, ...outfit },
    owned: starterClothes(),
    wallet: 10,
    celengan: { goal: null, saved: 0 },
    stars: 0,
    skills,
    career: { job: band === 'kecil' ? 'tk' : band === 'anak' ? 'sekolah' : 'kasir', level: 1, sessions: 0, correct: 0 },
    senamCount: 0,
    friendship: {},
    needs: { lapar: 80, energi: 85, bersih: 80, senang: 75, sosial: 70 },
    dailyLimit: rules.defaultDailyMinutes,
    timeLog: { date: null, minutes: 0 },
    daily: { date: null, missions: [] },
    chapter: newChapterState(),
    placed: false,
  };
}

export function makeFamily() {
  return {
    fund: 0,
    furniture: [],
    ownedBig: [],
    loans: [],
    day: 1,
    lastDate: null,
    weather: 'cerah',
    catalogFurniture: FURNITURE.map((f) => f.id),
  };
}

export function emptySave() {
  return {
    version: SAVE_VERSION,
    profiles: [],
    activeId: null,
    family: makeFamily(),
    settings: { quality: 'sedang', clock: 'cepat', volume: 0.7, walls: 'potong', voice: true, haptics: true },
    parentPin: null,
  };
}

const MIGRATIONS = {
  // v2: bab cerita + tes level awal. Profil lama yang sudah pernah kerja dianggap sudah dites.
  1: (data) => ({
    ...data,
    version: 2,
    profiles: (data.profiles ?? []).map((p) => ({ chapter: newChapterState(), placed: (p.career?.sessions ?? 0) > 0, ...p })),
  }),
};

export function migrate(data) {
  let d = data;
  let guard = 0;
  while (d && d.version < SAVE_VERSION && guard++ < 50) {
    const m = MIGRATIONS[d.version];
    if (!m) throw new Error(`Tidak ada migrasi dari versi ${d.version}`);
    d = m(d);
  }
  return d;
}

export function serialize(save) { return JSON.stringify(save); }

export function deserialize(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !Number.isInteger(data.version)) throw new Error('Save rusak');
  const d = migrate(data);
  const base = emptySave();
  return { ...base, ...d, settings: { ...base.settings, ...d.settings }, family: { ...base.family, ...d.family } };
}

export function load(storage = globalThis.localStorage) {
  if (!storage) return emptySave();
  for (const key of [KEY, `${KEY}.bak`]) {
    const text = storage.getItem(key);
    if (!text) continue;
    try { return deserialize(text); } catch (e) { console.warn('Gagal membaca', key, e); }
  }
  return emptySave();
}

export function store(save, storage = globalThis.localStorage) {
  if (!storage) return;
  const text = serialize(save);
  const prev = storage.getItem(KEY);
  if (prev) storage.setItem(`${KEY}.bak`, prev);
  storage.setItem(KEY, text);
}
