// Layar mini game matematika: soal dibacakan, visual besar, pilihan bergambar.
// Profil anak kecil: tanpa kata "salah", jawaban keliru → coba lagi dengan petunjuk.
import { el, btn, openScreen, closeScreen, closeButton } from './ui.js';
import { audio } from '../engine/audio.js';
import { makeQuestion, isCorrect, rupiah, GAMES } from '../minigames/math.js';
import { rng } from '../core/rng.js';

const ANGKA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh'];
const PRAISE = ['Hebat!', 'Pintar sekali!', 'Keren!', 'Mantap!', 'Luar biasa!'];
const GENTLE = ['Hampir! Coba lagi ya.', 'Ayo coba sekali lagi.', 'Pelan-pelan, hitung lagi ya.'];

/**
 * Jalankan sesi mini game.
 * opts: { title, icon, bandId, games: [id], count, levelOf(gameId), onAnswer(gameId, correct, q), onDone({correct,total}) }
 */
export function runSession(opts) {
  const kid = opts.bandId === 'kecil';
  let i = 0, correctCount = 0, firstTry = true;
  const card = el('div', { class: 'card modal mg' });
  openScreen(card, { dismissable: false, onClose: () => opts.onDone?.({ correct: correctCount, total: i, aborted: i < opts.count }) });

  function next() {
    if (i >= opts.count) return finish();
    const gameId = opts.games[i % opts.games.length];
    const q = opts.makeQ ? { game: gameId, level: 1, ...opts.makeQ(i) } : makeQuestion(gameId, opts.levelOf(gameId), rng);
    firstTry = true;
    render(q, gameId);
  }

  function finish() {
    card.innerHTML = '';
    const stars = correctCount >= opts.count ? '⭐⭐⭐' : correctCount >= opts.count / 2 ? '⭐⭐' : '⭐';
    card.append(
      el('div', { style: { fontSize: '80px' } }, '🎉'),
      el('h2', {}, kid ? 'Selesai! Hebat sekali!' : `Selesai! ${correctCount}/${opts.count} benar di percobaan pertama`),
      el('div', { style: { fontSize: '48px', margin: '10px 0 18px' } }, stars),
      btn('Lanjut ▶', () => closeScreen(), { cls: 'btn big', speak: 'Lanjut' }),
    );
    audio.happy();
    audio.speak(kid ? 'Selesai! Kamu hebat sekali!' : `Selesai. ${correctCount} dari ${opts.count} benar.`);
  }

  function answered(q, gameId, value, node) {
    const ok = isCorrect(q, value);
    if (ok) {
      if (firstTry) correctCount++;
      opts.onAnswer?.(gameId, firstTry, q);
      node?.classList.add('right');
      audio.coin();
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      feedback.textContent = `✅ ${praise}`;
      audio.speak(praise);
      i++;
      setTimeout(next, 1100);
    } else {
      firstTry = false;
      node?.classList.add('wrong');
      if (kid) {
        const g = GENTLE[Math.floor(Math.random() * GENTLE.length)];
        feedback.textContent = `💡 ${g}`;
        audio.soft();
        audio.speak(`${g} ${q.hint ?? ''}`);
        setTimeout(() => node?.classList.remove('wrong'), 400);
      } else {
        opts.onAnswer?.(gameId, false, q);
        const shown = typeof q.answer === 'number' ? rupiah(q.answer) : q.answer;
        feedback.textContent = `💡 Jawabannya ${shown}. ${q.hint ?? ''}`;
        audio.soft();
        i++;
        setTimeout(next, 2600);
      }
    }
  }

  let feedback;
  function render(q, gameId) {
    card.innerHTML = '';
    const g = GAMES[gameId];
    const dots = el('div', { class: 'progress-dots' }, ...Array.from({ length: opts.count }, (_, k) => el('i', { class: k < i ? 'ok' : '' })));
    const say = () => audio.speak(q.prompt);
    card.append(
      closeButton(),
      el('div', { class: 'hint' }, `${g.icon} ${opts.title ?? g.title}${kid ? '' : ` · level ${q.level}`}`),
      dots,
      el('div', { class: 'q' }, btn('🔊', say, { cls: 'speak', title: 'Dengarkan' }), kid ? '' : q.prompt),
      renderVisual(q),
    );
    feedback = el('div', { class: 'feedback' });
    card.append(renderInput(q, gameId), feedback);
    say();
  }

  function renderVisual(q) {
    const v = q.visual ?? {};
    const box = el('div', { class: 'visual' });
    if (v.kind === 'items') {
      let counted = 0;
      const grp = el('div', { class: 'grp' });
      v.items.forEach((it) => {
        const s = el('span', { class: 'tap' }, it);
        s.addEventListener('click', () => {
          if (s.classList.contains('counted')) return;
          s.classList.add('counted');
          counted++;
          audio.speak(ANGKA[counted] ?? String(counted));
        });
        grp.append(s);
      });
      box.append(grp);
    } else if (v.kind === 'groups') {
      v.groups.forEach((gr, k) => {
        if (k) box.append(el('span', {}, '➕'));
        box.append(el('div', { class: 'grp' }, ...gr.map((x) => el('span', {}, x))));
      });
    } else if (v.kind === 'pattern') {
      box.append(el('div', { class: 'grp', style: { maxWidth: '640px' } }, ...v.seq.map((x) => el('span', {}, x))));
    } else if (v.kind === 'price') {
      box.append(el('span', { style: { fontSize: '90px' } }, v.item), el('div', { class: 'grp', style: { fontSize: '34px', fontWeight: 900 } }, `🏷️ ${v.price}`, el('span', { class: 'dots' }, '●'.repeat(Math.min(v.price, 25)))));
    } else if (v.kind === 'receipt') {
      const r = el('div', { class: 'receipt' }, ...v.lines.map((l) => el('div', {}, el('span', {}, l.name), el('b', {}, rupiah(l.price)))));
      if (v.paid) r.append(el('hr'), el('div', {}, el('span', {}, 'Dibayar'), el('b', {}, rupiah(v.paid))));
      box.append(el('span', {}, '🧾'), r);
    } else if (v.kind === 'rect') {
      const k = Math.min(300 / v.w, 160 / v.h);
      box.append(el('div', { class: 'rect-vis', style: { width: `${v.w * k}px`, height: `${v.h * k}px` } },
        el('span', { style: { left: '50%', top: '-34px', transform: 'translateX(-50%)' } }, `${v.w} m`),
        el('span', { style: { left: '-58px', top: '50%', transform: 'translateY(-50%)' } }, `${v.h} m`)));
    } else if (v.kind === 'recipe') {
      box.append(el('div', { class: 'grp', style: { fontSize: '30px', fontWeight: 800 } }, `📖 ${v.base} porsi = ${v.per} ${v.unit}`), el('span', {}, '➡️'), el('div', { class: 'grp', style: { fontSize: '30px', fontWeight: 800 } }, `🍽️ ${v.target} porsi = ?`));
    } else if (v.kind === 'tag') {
      box.append(el('span', {}, '👗'), el('div', { class: 'grp', style: { fontSize: '30px', fontWeight: 800 } }, `${v.price} koin`, el('br'), `−${v.d1}%${v.d2 ? ` lalu −${v.d2}%` : ''}`));
    } else if (v.kind === 'bank') {
      box.append(el('span', {}, '🏦'), el('div', { class: 'grp', style: { fontSize: '26px', fontWeight: 800 } }, `${v.p} koin · ${v.r}%${v.t ? ` · ${v.t} tahun` : ` · ${v.n}× cicilan`}`));
    }
    return box;
  }

  function renderInput(q, gameId) {
    if (q.input === 'choices' || (kid && q.input === 'number')) {
      const row = el('div', { class: 'choices' });
      for (const c of q.choices) {
        const b = el('button', { class: 'choice' }, c.label, kid && typeof c.value === 'number' && c.value <= 20 ? el('span', { class: 'dots' }, '●'.repeat(c.value)) : '');
        b.addEventListener('click', () => answered(q, gameId, c.value, b));
        b.addEventListener('mouseenter', () => { if (kid) audio.speak(typeof c.value === 'number' ? (ANGKA[c.value] ?? String(c.value)) : ''); });
        row.append(b);
      }
      return row;
    }
    if (q.input === 'coins') {
      const tray = el('div', { class: 'tray' });
      let sum = 0;
      const total = el('div', { style: { fontSize: '24px', fontWeight: 900, margin: '8px' } }, '0');
      const refresh = () => { total.textContent = kid ? `${'●'.repeat(sum)}  ${sum}` : String(sum); };
      const coins = el('div', { class: 'row', style: { justifyContent: 'center', margin: '12px 0' } });
      for (const v of q.coins) {
        const c = el('button', { class: 'coinbtn' }, String(v));
        c.addEventListener('click', () => {
          audio.tone([880 + v * 60], { dur: 0.08, vol: 0.1 });
          sum += v; refresh();
          const chip = el('div', { class: 'coin-in' }, String(v));
          chip.addEventListener('click', () => { chip.remove(); sum -= v; refresh(); });
          tray.append(chip);
          audio.speak(ANGKA[sum] ?? String(sum));
        });
        coins.append(c);
      }
      const pay = btn('✅ Bayar', () => answered(q, gameId, sum, pay), { cls: 'btn big', speak: 'Bayar' });
      return el('div', {}, el('div', { class: 'row', style: { justifyContent: 'center' } }, tray), total, coins, pay);
    }
    // keypad angka
    let txt = '';
    const ans = el('div', { class: 'answer' }, ' ');
    const set = (t) => { txt = t; ans.textContent = txt || ' '; };
    const pad = el('div', { class: 'keypad' });
    for (const k of ['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫']) {
      pad.append(btn(k, () => set(k === '⌫' ? txt.slice(0, -1) : txt.length < 9 ? txt + k : txt), { cls: '' }));
    }
    const ok = btn('OK ✔', () => { if (txt) answered(q, gameId, txt, ans); }, { cls: 'btn big' });
    const onKey = (e) => {
      if (!document.body.contains(ans)) { window.removeEventListener('keydown', onKey); return; }
      if (/^[0-9]$/.test(e.key)) set(txt + e.key);
      else if (e.key === ',' || e.key === '.') set(`${txt},`);
      else if (e.key === 'Backspace') set(txt.slice(0, -1));
      else if (e.key === 'Enter' && txt) answered(q, gameId, txt, ans);
    };
    window.addEventListener('keydown', onKey);
    return el('div', {}, ans, pad, el('div', { style: { marginTop: '12px' } }, ok));
  }

  next();
}
