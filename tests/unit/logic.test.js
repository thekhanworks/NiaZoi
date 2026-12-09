import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../../src/core/rng.js';
import { GAMES, makeQuestion, isCorrect, gamesForBand } from '../../src/minigames/math.js';
import { recordAnswer, initialSkill } from '../../src/game/adaptive.js';
import { bandForAge, rulesFor, ageFromBirthYear } from '../../src/game/age.js';
import { stackedDiscount, installmentPlan, purchase, newDay, payFor, transfer } from '../../src/game/economy.js';
import { CLOTHES, outfitMatch, BIG_ITEMS } from '../../src/game/catalog.js';
import { makeProfile, makeFamily, emptySave, serialize, deserialize, load, store } from '../../src/game/save.js';
import { dailyMissions, progressMission, allDone } from '../../src/game/missions.js';
import { decayNeeds, applyEffects, mood } from '../../src/sim/needs.js';
import { NavGrid } from '../../src/sim/nav.js';
import { GameClock } from '../../src/sim/clock.js';

test('ada 8 mini game matematika dan semuanya menghasilkan soal valid di semua level', () => {
  assert.equal(Object.keys(GAMES).length, 8);
  const rng = makeRng(42);
  for (const id of Object.keys(GAMES)) {
    for (let level = 1; level <= 10; level++) {
      for (let k = 0; k < 25; k++) {
        const q = makeQuestion(id, level, rng);
        assert.ok(q.prompt, `${id} L${level} tanpa prompt`);
        assert.ok(['choices', 'number', 'coins'].includes(q.input));
        assert.ok(isCorrect(q, q.answer), `${id} L${level} jawaban sendiri salah`);
        if (q.input === 'choices') {
          assert.ok(q.choices.some((c) => isCorrect(q, c.value)), `${id} L${level} jawaban tidak ada di pilihan`);
          assert.equal(new Set(q.choices.map((c) => String(c.value))).size, q.choices.length, `${id} pilihan dobel`);
        }
        if (typeof q.answer === 'number') assert.ok(Number.isFinite(q.answer) && q.answer >= 0);
      }
    }
  }
});

test('hitung level 1 untuk anak 4 tahun hanya 1–5', () => {
  const rng = makeRng(1);
  for (let i = 0; i < 200; i++) {
    const q = makeQuestion('hitung', 1, rng);
    assert.ok(q.answer >= 1 && q.answer <= 5);
  }
});

test('jawaban angka diterima dengan koma desimal', () => {
  const q = { answer: 1.5 };
  assert.ok(isCorrect(q, '1,5'));
  assert.ok(isCorrect(q, '1.5'));
  assert.ok(!isCorrect(q, '15'));
});

test('kesulitan adaptif naik setelah 3 benar dan turun setelah 2 salah', () => {
  let s = initialSkill('anak');
  assert.equal(s.level, 3);
  s = recordAnswer(recordAnswer(recordAnswer(s, true), true), true);
  assert.equal(s.level, 4);
  s = recordAnswer(recordAnswer(s, false), false);
  assert.equal(s.level, 3);
  let k = initialSkill('kecil');
  k = recordAnswer(recordAnswer(k, false), false);
  assert.equal(k.level, 1, 'tidak turun di bawah 1');
});

test('profil usia: usia tidak jelas = anak, aturan per kelompok', () => {
  assert.equal(bandForAge(null).id, 'kecil');
  assert.equal(bandForAge(4).id, 'kecil');
  assert.equal(bandForAge(9).id, 'anak');
  assert.equal(bandForAge(15).id, 'remaja');
  assert.equal(bandForAge(40).id, 'dewasa');
  assert.ok(rulesFor(4).noFailWords && rulesFor(4).timeLimitRequired && !rulesFor(4).showDiscounts);
  assert.ok(rulesFor(16).allowInstallments && !rulesFor(16).romance);
  assert.ok(rulesFor(30).romance);
  assert.equal(ageFromBirthYear(2022, new Date('2026-12-09')), 4);
});

test('ekonomi: diskon bertingkat, cicilan, celengan, dana keluarga', () => {
  assert.equal(stackedDiscount(100, 30, 10), 63);
  const plan = installmentPlan(300, 10, 5);
  assert.equal(plan.total, 330);
  assert.equal(plan.per, 66);
  const kid = { ...makeProfile({ name: 'Khanha', birthYear: new Date().getFullYear() - 4 }), wallet: 5 };
  const fam = makeFamily();
  const hat = CLOTHES.find((c) => c.id === 'topi_pantai');
  const r = purchase({ profile: kid, family: fam, item: hat });
  assert.ok(r.ok);
  assert.equal(r.profile.wallet, 0);
  assert.ok(r.profile.owned.includes('topi_pantai'));
  assert.equal(kid.wallet, 5, 'input tidak diubah');
  const car = BIG_ITEMS.find((b) => b.id === 'mobil_keluarga');
  assert.equal(purchase({ profile: { ...kid, wallet: 999 }, family: fam, item: car, source: 'cicilan' }).ok, false, 'anak tidak boleh cicil');
  const t = transfer({ ...kid, wallet: 20 }, fam, 15, 'celengan');
  assert.equal(t.profile.celengan.saved, 15);
  const adult = { ...makeProfile({ name: 'Ayah', birthYear: 1990 }), wallet: 100 };
  const loan = purchase({ profile: adult, family: fam, item: car, source: 'cicilan', plan });
  assert.ok(loan.ok);
  assert.equal(loan.profile.wallet, 34);
  const day = newDay(loan.family, [loan.profile], BIG_ITEMS);
  assert.equal(day.profiles[0].wallet, 34 - 66 < 0 ? 34 : -32);
  assert.equal(day.family.loans[0].late, 1);
});

test('bayaran sesuai tabel PDF', () => {
  assert.equal(payFor('kecil', 'math'), 1);
  assert.equal(payFor('anak', 'math'), 3);
  assert.equal(payFor('kecil', 'outfitMatch'), 5);
  assert.equal(payFor('anak', 'math', { combo: 3 }), 9);
  assert.equal(payFor('dewasa', 'daily', { overtime: true }), 45);
});

test('katalog punya minimal 30 baju dan kecocokan tema bekerja', () => {
  assert.ok(CLOTHES.length >= 30);
  assert.equal(new Set(CLOTHES.map((c) => c.id)).size, CLOTHES.length);
  assert.equal(outfitMatch({ atasan: 'jaket_hujan', bawahan: 'celana_jeans', sepatu: 'sepatu_bot', topi: 'tanpa_topi' }, 'hujan'), 2 / 3);
  assert.equal(outfitMatch({ atasan: 'piyama_atas', bawahan: 'piyama_bawah', sepatu: 'sandal', topi: 'tanpa_topi' }, 'tidur'), 1);
});

test('save: serialisasi bolak-balik dan cadangan dipakai bila utama rusak', () => {
  const s = emptySave();
  s.profiles.push(makeProfile({ name: 'Bunda', birthYear: 1992 }));
  const back = deserialize(serialize(s));
  assert.equal(back.profiles[0].name, 'Bunda');
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  store(s, storage);
  store(s, storage);
  mem.set('kotakecilku.save', '{rusak');
  assert.equal(load(storage).profiles[0].name, 'Bunda');
  assert.throws(() => deserialize('{"a":1}'));
});

test('misi harian anak kecil berisi 3 hitungan dan bisa selesai', () => {
  let ms = dailyMissions('kecil', 'hujan');
  assert.equal(ms.find((m) => m.id === 'hitung').goal, 3);
  assert.equal(ms.find((m) => m.id === 'baju_tema').theme, 'hujan');
  for (const m of ms) ms = progressMission(ms, m.id, m.goal).missions;
  assert.ok(allDone(ms));
});

test('kebutuhan turun seiring waktu dan naik dengan aksi', () => {
  const n = { lapar: 50, energi: 50, bersih: 50, senang: 50, sosial: 50 };
  const d = decayNeeds(n, 60);
  assert.ok(d.lapar < 50 && d.energi < 50);
  assert.ok(decayNeeds(n, 60, { night: true }).energi < d.energi);
  assert.equal(applyEffects(n, { lapar: 80 }).lapar, 100);
  assert.ok(mood({ lapar: 100, energi: 100, bersih: 100, senang: 100, sosial: 100 }).score > 90);
});

test('A* menemukan jalan memutari dinding', () => {
  const g = new NavGrid({ minX: 0, minZ: 0, maxX: 10, maxZ: 10, cell: 0.5 });
  g.rect(4.8, 0, 5.2, 8, 1, 0); // dinding dengan celah di z 8..10
  const p = g.findPath(1, 1, 9, 1);
  assert.ok(p && p.length >= 3);
  assert.ok(p.some(([, z]) => z >= 8), 'lewat celah');
  for (let i = 0; i < p.length - 1; i++) assert.ok(g.lineFree(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
  g.rect(0, 7.9, 10, 10, 1, 0);
  assert.equal(g.findPath(1, 1, 9, 1), null, 'tidak ada jalan bila tertutup');
});

test('jam cepat: 1 detik = 1 menit dan memicu hari baru', () => {
  const c = new GameClock('cepat', 1439);
  let days = 0;
  c.on((e) => { if (e === 'newDay') days++; });
  c.update(2);
  assert.equal(days, 1);
  assert.equal(c.day, 2);
  assert.ok(c.minutes < 2);
});
