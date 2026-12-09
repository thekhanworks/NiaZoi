import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, chaptersFor, newChapterState, currentChapter, currentStep, chapterEvent, advanceChapter, pendingOutfitThemes } from '../../src/game/chapters.js';
import { deserialize, makeProfile } from '../../src/game/save.js';
import { CLOTHES, outfitMatch } from '../../src/game/catalog.js';
import { ACTIONS } from '../../src/sim/actions.js';

test('minimal 3 bab cerita untuk anak kecil, bab wawancara hanya 13+', () => {
  assert.ok(chaptersFor('kecil').length >= 3);
  assert.ok(!chaptersFor('kecil').some((c) => c.id === 'wawancara'));
  assert.ok(chaptersFor('remaja').some((c) => c.id === 'wawancara'));
});

test('event bab: tidak dihitung sebelum dimulai, lalu selesai dan lanjut', () => {
  let st = newChapterState();
  assert.equal(chapterEvent(st, 'kecil', 'act:mandi').stepDone, null);
  st = { ...st, started: true };
  const ch = currentChapter(st, 'kecil');
  let last;
  for (const step of ch.steps) {
    last = chapterEvent(st, 'kecil', step.on[0]);
    assert.ok(last.stepDone);
    st = last.state;
  }
  assert.equal(last.chapterDone, ch);
  assert.equal(currentStep(st, 'kecil'), null);
  st = advanceChapter(st);
  assert.equal(currentChapter(st, 'kecil').id, CHAPTERS[1].id);
  assert.equal(st.started, false);
});

test('langkah boleh tidak berurutan dan event yang sama tidak dihitung dua kali', () => {
  let st = { ...newChapterState(), started: true };
  const r1 = chapterEvent(st, 'kecil', 'act:ngobrol');
  assert.equal(r1.stepDone.icon, '👋');
  const r2 = chapterEvent(r1.state, 'kecil', 'act:ngobrol');
  assert.equal(r2.stepDone, null);
});

test('setiap bab bisa diselesaikan: hadiah baju cocok dengan tema, aksi ada', () => {
  for (const ch of CHAPTERS) {
    for (const step of ch.steps) {
      for (const ev of step.on) {
        if (ev.startsWith('act:')) assert.ok(ACTIONS[ev.slice(4).split('@')[0]], `${ch.id}: aksi ${ev}`);
        if (ev.startsWith('outfit:')) {
          const theme = ev.slice(7);
          const outfit = { atasan: 'kaus_merah', bawahan: 'celana_jeans', sepatu: 'sneakers', topi: 'tanpa_topi' };
          for (const id of ch.gift ?? []) { const c = CLOTHES.find((x) => x.id === id); assert.ok(c, id); outfit[c.slot] = id; }
          assert.ok(outfitMatch(outfit, theme) >= 0.33, `${ch.id}: baju hadiah cocok ${theme}`);
        }
      }
    }
  }
});

test('tema baju yang ditunggu bab', () => {
  const st = { ...newChapterState(), index: 1, started: true };
  assert.deepEqual(pendingOutfitThemes(st, 'kecil'), ['pesta']);
});

test('migrasi simpanan v1 → v2 menambah bab dan status tes awal', () => {
  const p = makeProfile({ name: 'Lama', birthYear: new Date().getFullYear() - 8 });
  delete p.chapter; delete p.placed;
  p.career.sessions = 4;
  const d = deserialize(JSON.stringify({ version: 1, profiles: [p], activeId: p.id }));
  assert.equal(d.version, 2);
  assert.equal(d.profiles[0].placed, true);
  assert.deepEqual(d.profiles[0].chapter, newChapterState());
});
