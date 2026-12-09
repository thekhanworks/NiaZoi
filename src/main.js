// Titik masuk Kota Kecilku.
import { Game } from './game/game.js';

const bar = document.getElementById('load-bar');
const loading = document.getElementById('loading');
const game = new Game(document.getElementById('game'));

game.init((f) => { bar.style.width = `${Math.round(f * 100)}%`; })
  .then(() => { loading.classList.add('done'); setTimeout(() => loading.remove(), 800); })
  .catch((err) => {
    console.error(err);
    loading.querySelector('p').textContent = `Gagal memuat: ${err.message}`;
  });
