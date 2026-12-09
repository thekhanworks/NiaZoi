// Layar bab cerita: pembuka bergambar yang dibacakan narator, dan layar tamat bab dengan hadiah.
import { el, btn, openScreen, closeScreen, coinFly } from './ui.js';
import { audio } from '../engine/audio.js';

export function chapterIntroScreen(game, ch, number, { onStart } = {}) {
  let i = 0;
  const card = el('div', { class: 'card modal story chapter' });
  const render = () => {
    const [art, text] = ch.intro[i];
    const last = i === ch.intro.length - 1;
    card.innerHTML = '';
    card.append(
      el('div', { class: 'hint' }, `📖 Bab ${number}: ${ch.title}`),
      el('div', { class: 'art' }, art),
      el('div', { class: 'page' }, text),
      el('div', { class: 'dots' }, ...ch.intro.map((_, k) => el('span', { class: k === i ? 'on' : '' }))),
      el('div', { class: 'row', style: { justifyContent: 'space-between' } },
        btn('🔊', () => audio.speak(text), { cls: 'btn ghost' }),
        btn(last ? `${ch.icon} Ayo mulai!` : 'Lanjut ▶', () => { if (last) closeScreen(); else { i++; render(); } }, { cls: 'btn big', speak: last ? 'Ayo mulai' : 'Lanjut' })));
    audio.speak(i === 0 ? `Bab ${number}. ${ch.title}. ${text}` : text);
  };
  render();
  openScreen(card, { onClose: onStart });
}

export function chapterDoneScreen(game, ch, number, { reward, next, onNext } = {}) {
  const card = el('div', { class: 'card modal story chapter done' },
    el('div', { class: 'art' }, '🏆'),
    el('h2', {}, `Bab ${number} tamat!`),
    el('div', { class: 'page' }, ch.outro),
    el('div', { class: 'reward' }, `+${reward.coins} 🪙   +${reward.stars} ⭐`),
    next ? el('p', { class: 'sub' }, `Berikutnya: ${next.icon} ${next.title}`) : el('p', { class: 'sub' }, 'Semua bab sudah tamat. Kamu hebat!'),
    el('div', { class: 'row', style: { justifyContent: 'center' } },
      btn(next ? 'Lanjut ▶' : 'Selesai ✔', () => closeScreen(), { cls: 'btn big', speak: 'Lanjut' })));
  openScreen(card, { onClose: onNext });
  audio.happy();
  coinFly(Math.min(reward.coins, 8));
  audio.speak(`Hore! Bab ${number} tamat. ${ch.outro}`);
}
