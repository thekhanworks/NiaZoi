// Pembuat karakter, lemari baju, toko, dan bank.
import { el, btn, openScreen, closeScreen, closeButton, toast, root, coinFly } from './ui.js';
import { audio } from '../engine/audio.js';
import { CLOTHES, FURNITURE, BIG_ITEMS, clothesBySlot, clothById, outfitMatch } from '../game/catalog.js';
import { SKIN_TONES, HAIR_COLORS, EYE_COLORS, HAIR_STYLES } from '../game/save.js';
import { bandForAge, rulesFor } from '../game/age.js';
import { purchase, transfer, installmentPlan, stackedDiscount } from '../game/economy.js';
import { WEATHER } from '../game/missions.js';
import { runSession } from './minigame.js';

const SLOT_LABEL = { atasan: '👕 Atasan', bawahan: '👖 Bawahan', sepatu: '👟 Sepatu', topi: '🧢 Topi' };
const HAIR_LABEL = { pendek: 'Pendek', panjang: 'Panjang', kuncir: 'Kuncir', keriting: 'Keriting', cepak: 'Cepak', sanggul: 'Sanggul', botak: 'Botak' };
const THEME_LABEL = { santai: 'santai', hujan: 'hujan', dingin: 'dingin', pesta: 'pesta', tidur: 'tidur', olahraga: 'olahraga', sekolah: 'sekolah', kerja: 'kerja', pantai: 'pantai', masak: 'masak' };

function swatchFor(item) {
  const bg = item.pattern === 1 ? `repeating-linear-gradient(0deg, ${item.color} 0 8px, ${item.color2} 8px 12px)`
    : item.pattern === 2 ? `radial-gradient(${item.color2} 25%, transparent 26%) 0 0/14px 14px, ${item.color}`
      : item.pattern === 3 ? `repeating-conic-gradient(${item.color} 0 25%, ${item.color2} 0 50%) 0 0/16px 16px`
        : item.pattern === 4 ? `radial-gradient(${item.color2} 18%, transparent 20%) 0 0/16px 16px, ${item.color}`
          : item.color;
  return el('div', { class: 'sw2', style: { background: item.style === 'none' ? 'repeating-linear-gradient(45deg,#eee 0 6px,#fff 6px 12px)' : bg } });
}

/**
 * Panel pembuat karakter / lemari. mode: 'creator' | 'wardrobe'
 */
export function creatorPanel(game, profile, { mode = 'creator', theme = null, firstTime = false, onClose } = {}) {
  const kid = bandForAge(profile.age).id === 'kecil';
  const panel = el('div', { class: 'creator' });
  const tabs = mode === 'creator' ? ['Tubuh', 'Kulit & mata', 'Rambut', 'Baju'] : ['Baju'];
  let tab = tabs[0];
  const original = JSON.stringify({ a: profile.appearance, o: profile.outfit });
  const apply = () => game.applyAppearance(profile);

  const render = () => {
    panel.innerHTML = '';
    const head = el('header', {},
      el('h2', {}, mode === 'creator' ? `✨ ${firstTime ? 'Buat karaktermu' : 'Ubah penampilan'}` : '👗 Lemari baju'),
      theme ? el('div', { class: 'hint', style: { fontSize: '16px', marginTop: '6px' } }, `Misi: baju untuk ${WEATHER[theme]?.label ?? THEME_LABEL[theme] ?? theme} ${WEATHER[theme]?.icon ?? ''}`) : '',
      el('div', { class: 'hint' }, `${profile.name} · ${bandForAge(profile.age).label}`));
    const tabRow = el('div', { class: 'tabs' }, ...tabs.map((t) => btn(t, () => { tab = t; render(); }, { cls: `tab${t === tab ? ' on' : ''}`, speak: t })));
    const body = el('div', { class: 'body' });
    const a = profile.appearance;

    if (tab === 'Tubuh') {
      const slider = (key, label, min, max, step) => {
        const val = el('span', {}, `${Math.round(a[key] * 100)}%`);
        const r = el('input', { type: 'range', min, max, step, value: a[key] });
        r.addEventListener('input', () => { a[key] = Number(r.value); val.textContent = `${Math.round(a[key] * 100)}%`; apply(); });
        return el('div', { class: 'slider' }, el('label', {}, label, val), r);
      };
      body.append(slider('height', '📏 Tinggi', 0.9, 1.1, 0.01), slider('build', '💪 Badan', 0.85, 1.2, 0.01), slider('head', '🙂 Kepala', 0.9, 1.15, 0.01),
        el('p', { class: 'hint' }, 'Semua usia memakai satu kerangka yang sama; ukuran dasar mengikuti usia profil.'));
    }
    if (tab === 'Kulit & mata') {
      body.append(el('div', { class: 'section-title' }, 'Warna kulit'), swatches(SKIN_TONES, a.skin, (c) => { a.skin = c; apply(); render(); }));
      body.append(el('div', { class: 'section-title' }, 'Warna mata'), swatches(EYE_COLORS, a.eyeColor, (c) => { a.eyeColor = c; apply(); render(); }));
    }
    if (tab === 'Rambut') {
      body.append(el('div', { class: 'section-title' }, 'Gaya'), el('div', { class: 'chips' }, ...[...HAIR_STYLES, 'botak'].map((s) => btn(HAIR_LABEL[s], () => { a.hairStyle = s; apply(); render(); }, { cls: `chip${a.hairStyle === s ? ' on' : ''}`, speak: HAIR_LABEL[s] }))));
      body.append(el('div', { class: 'section-title' }, 'Warna'), swatches(HAIR_COLORS, a.hairColor, (c) => { a.hairColor = c; apply(); render(); }));
    }
    if (tab === 'Baju') {
      for (const slot of ['atasan', 'bawahan', 'sepatu', 'topi']) {
        body.append(el('div', { class: 'section-title' }, SLOT_LABEL[slot]));
        const grid = el('div', { class: 'items' });
        for (const it of clothesBySlot(slot)) {
          const owned = profile.owned.includes(it.id) || it.price === 0;
          const on = profile.outfit[slot] === it.id;
          const fits = theme && it.tags.includes(theme);
          const b = el('button', { class: `item${on ? ' on' : ''}${owned ? '' : ' locked'}` },
            swatchFor(it), kid ? '' : it.name,
            el('div', { class: 'tagline' }, fits ? '✅ cocok' : ''),
            owned ? '' : el('div', { class: 'price' }, `🔒 ${it.price} 🪙`));
          b.addEventListener('mouseenter', () => { if (kid) audio.speak(it.name); });
          b.addEventListener('click', () => {
            audio.click();
            if (!owned) { toast(`Beli dulu di toko: ${it.name} (${it.price} koin)`, { speak: kid ? `${it.name}. Beli dulu di toko ya.` : false }); return; }
            profile.outfit = { ...profile.outfit, [slot]: it.id };
            apply();
            render();
          });
          grid.append(b);
        }
        body.append(grid);
      }
    }

    const done = btn(mode === 'creator' ? '✔ Selesai' : '✔ Pakai', () => close(true), { cls: 'btn big', speak: 'Selesai' });
    const footer = el('footer', {}, done,
      mode === 'creator' && !firstTime ? btn('↺ Batal', () => { const o = JSON.parse(original); profile.appearance = o.a; profile.outfit = o.o; apply(); close(false); }, { cls: 'btn ghost' }) : '',
      el('span', { class: 'hint' }, 'Seret layar untuk memutar'));
    panel.append(head, tabRow, body, footer);
  };

  const close = (ok) => {
    panel.remove();
    game.persist();
    onClose?.(ok);
  };
  render();
  root().append(panel);
  audio.speak(mode === 'creator' ? 'Ayo buat karaktermu!' : theme ? `Pilih baju untuk hari ${WEATHER[theme]?.label ?? theme}.` : 'Pilih bajumu.');
  return panel;
}

function swatches(colors, current, onPick) {
  return el('div', { class: 'swatches' }, ...colors.map((c) => {
    const s = el('button', { class: `sw${c === current ? ' on' : ''}`, style: { background: c }, title: c });
    s.addEventListener('click', () => { audio.click(); onPick(c); });
    return s;
  }));
}

/** Toko: baju, perabot, barang besar. */
export function shopScreen(game, profile) {
  const rules = rulesFor(profile.age);
  const kid = bandForAge(profile.age).id === 'kecil';
  let tab = 'Baju';
  const card = el('div', { class: 'card modal shop' });
  // diskon harian untuk 13+ (latihan diskon bertingkat)
  const saleId = CLOTHES[(game.save.family.day * 7) % CLOTHES.length].id;

  const render = () => {
    card.innerHTML = '';
    const fam = game.save.family;
    const jarPct = profile.celengan?.goal ? Math.min(100, (profile.celengan.saved / profile.celengan.goal) * 100) : 0;
    card.append(closeButton(), el('h2', {}, '🛍️ Toko Baju & Perabot'),
      el('div', { class: 'wallets' },
        el('div', { class: 'wallet' }, `🪙 Dompet: ${Math.floor(profile.wallet)}`),
        el('div', { class: 'wallet' }, el('span', { class: 'jar' }, el('i', { style: { height: `${jarPct}%` } })), ` Celengan: ${profile.celengan?.saved ?? 0}${profile.celengan?.goal ? ` / ${profile.celengan.goal}` : ''}`),
        el('div', { class: 'wallet' }, `🏠 Dana keluarga: ${Math.floor(fam.fund)}`)),
      el('div', { class: 'tabs' }, ...['Baju', 'Perabot', 'Barang besar'].map((t) => btn(t, () => { tab = t; render(); }, { cls: `tab${t === tab ? ' on' : ''}`, speak: t }))));
    const grid = el('div', { class: 'items' });
    const items = tab === 'Baju' ? CLOTHES.filter((c) => c.price > 0) : tab === 'Perabot' ? FURNITURE : BIG_ITEMS;
    for (const it of items) {
      const owned = tab === 'Barang besar' ? fam.ownedBig.includes(it.id) : tab === 'Baju' ? profile.owned.includes(it.id) : false;
      const locked = lockReason(profile, it);
      const sale = rules.showDiscounts && it.id === saleId;
      const price = sale ? stackedDiscount(it.price, 30, 10) : it.price;
      const b = el('button', { class: `item${owned ? ' on' : ''}${locked ? ' locked' : ''}` },
        it.slot ? swatchFor(it) : el('div', { style: { fontSize: '46px' } }, it.icon),
        kid ? '' : it.name,
        el('div', { class: 'price' }, owned ? '✔ punya' : locked ? `🔒 ${locked}` : sale ? `🏷️ ${it.price} −30% −10%` : `${price} 🪙`));
      b.addEventListener('mouseenter', () => { if (kid) audio.speak(`${it.name}, ${it.price} koin`); });
      b.addEventListener('click', () => { audio.click(); if (!owned && !locked) buy(it, sale); });
      grid.append(b);
    }
    card.append(grid);
    if (tab === 'Barang besar') card.append(el('p', { class: 'hint' }, kid ? 'Barang besar dibeli dengan celengan atau dana keluarga.' : rules.allowInstallments ? 'Barang besar bisa dicicil (bunga 10%) atau dibayar dana keluarga.' : 'Barang besar: isi celengan dulu, atau pakai dana keluarga.'));
  };

  const finishBuy = (res, it) => {
    if (!res.ok) { toast(res.reason, { speak: kid }); return; }
    game.updateProfile(res.profile); Object.assign(profile, res.profile);
    game.save.family = res.family;
    audio.happy();
    toast(`🎉 ${it.name} jadi milikmu!`, { good: true, speak: `Hore! ${it.name}` });
    game.onPurchased(it, profile);
    render();
  };

  const buy = (it, sale) => {
    const fam = game.save.family;
    if (it.slot || it.size) {
      if (kid && profile.wallet >= it.price) {
        // anak kecil membayar dengan menyeret koin pas
        runSession({ title: `Bayar ${it.name}`, bandId: 'kecil', games: ['koinPas'], count: 1,
          makeQ: () => ({ prompt: `Harganya ${it.price} koin. Seret koin sampai pas!`, visual: { kind: 'price', item: it.icon ?? '👕', price: it.price }, input: 'coins', coins: it.price > 5 ? [1, 2, 5] : [1], answer: it.price, hint: `Hitung sampai ${it.price}.` }),
          onDone: ({ aborted }) => { if (!aborted) finishBuy(purchase({ profile, family: fam, item: it }), it); } });
        return;
      }
      if (!rules.showDiscounts || !sale) return finishBuy(purchase({ profile, family: fam, item: it }), it);
      // 13+: hitung dulu harga diskon bertingkat untuk dapat diskonnya
      const final = stackedDiscount(it.price, 30, 10);
      runSession({ title: 'Hitung harga diskon', bandId: bandForAge(profile.age).id, games: ['diskon'], count: 1,
        makeQ: () => ({ prompt: `${it.name} ${it.price} koin, diskon 30% lalu tambahan 10%. Harga akhirnya?`, visual: { kind: 'tag', price: it.price, d1: 30, d2: 10 }, input: 'number', answer: final, choices: [], hint: 'Diskon kedua dari harga setelah diskon pertama.' }),
        onDone: ({ correct, aborted }) => { if (!aborted) finishBuy(purchase({ profile, family: fam, item: it, discountPct: correct ? 37 : 0 }), it); } });
      return;
    }
    // barang besar
    const opts = [];
    if ((profile.celengan?.saved ?? 0) >= it.price) opts.push(['🫙 Pakai celengan', 'celengan']);
    if (fam.fund >= it.price) opts.push(['🏠 Dana keluarga', 'keluarga']);
    if (profile.wallet >= it.price) opts.push(['🪙 Dompet', 'dompet']);
    if (rulesFor(profile.age).allowInstallments) opts.push([`📆 Cicil 5× (${installmentPlan(it.price, 10, 5).per}/hari)`, 'cicilan']);
    const goalBtn = btn(`🎯 Jadikan target celengan (${it.price})`, () => { profile.celengan = { ...(profile.celengan ?? { saved: 0 }), goal: it.price, goalId: it.id }; game.persist(); closeScreen(); toast('Target celengan disimpan! Isi celengan di Bank.', { good: true, speak: kid }); render(); }, { cls: 'btn ghost' });
    const c = el('div', { class: 'card modal', style: { width: 'min(520px,92vw)' } }, closeButton(), el('h2', {}, `${it.icon} ${it.name}`), el('p', { class: 'sub' }, `Harga ${it.price} koin`),
      el('div', { class: 'row' }, ...opts.map(([l, src]) => btn(l, () => { closeScreen(); finishBuy(purchase({ profile, family: fam, item: it, source: src, plan: src === 'cicilan' ? installmentPlan(it.price, 10, 5) : null }), it); }, { cls: 'btn' })), goalBtn),
      opts.length ? '' : el('p', { class: 'hint' }, 'Koin belum cukup. Kerja atau isi celengan dulu ya!'));
    openScreen(c);
  };

  render();
  openScreen(card, { onClose: () => game.persist() });
  audio.speak('Selamat datang di toko!');
}

function lockReason(profile, it) {
  if (it.unlock?.senam && (profile.senamCount ?? 0) < it.unlock.senam) return `senam ${profile.senamCount ?? 0}/${it.unlock.senam}`;
  if (it.needsMathLevel) {
    const lv = Math.max(...Object.values(profile.skills).map((s) => s.level));
    if (lv < it.needsMathLevel) return `mtk lv ${it.needsMathLevel}`;
  }
  return null;
}

/** Bank & kafe: celengan, dana keluarga, cicilan, kerja pegawai bank (13+). */
export function bankScreen(game, profile) {
  const rules = rulesFor(profile.age);
  const band = bandForAge(profile.age).id;
  const card = el('div', { class: 'card modal', style: { width: 'min(640px, 94vw)' } });
  const render = () => {
    const fam = game.save.family;
    card.innerHTML = '';
    const jarPct = profile.celengan?.goal ? Math.min(100, (profile.celengan.saved / profile.celengan.goal) * 100) : 0;
    const move = (n, to) => {
      const r = transfer(profile, fam, n, to);
      if (!r) { toast('Koin di dompet belum cukup.'); return; }
      Object.assign(profile, r.profile); game.save.family = r.family; game.persist();
      audio.coin(); coinFly(3); render();
    };
    card.append(closeButton(), el('h2', {}, '🏦 Bank & Kafe'),
      el('div', { class: 'wallets' }, el('div', { class: 'wallet' }, `🪙 Dompet: ${Math.floor(profile.wallet)}`), el('div', { class: 'wallet' }, `🏠 Dana keluarga: ${Math.floor(fam.fund)}`)),
      el('div', { class: 'section-title' }, '🫙 Celengan'),
      el('div', { class: 'row' }, el('span', { class: 'jar', style: { width: '90px', height: '110px' } }, el('i', { style: { height: `${jarPct}%` } })),
        el('div', {}, el('div', { style: { fontWeight: 800, fontSize: '20px' } }, `${profile.celengan?.saved ?? 0}${profile.celengan?.goal ? ` / ${profile.celengan.goal}` : ''} koin`),
          el('div', { class: 'row', style: { marginTop: '8px' } }, btn('+1', () => move(1, 'celengan'), { cls: 'btn' }), btn('+5', () => move(5, 'celengan'), { cls: 'btn' }), btn('+10', () => move(10, 'celengan'), { cls: 'btn' })))),
      el('div', { class: 'section-title' }, '🏠 Nabung untuk rumah keluarga (semua ikut menyumbang)'),
      el('div', { class: 'row' }, btn('+5', () => move(5, 'keluarga'), { cls: 'btn warn' }), btn('+20', () => move(20, 'keluarga'), { cls: 'btn warn' })));
    if (rules.allowInstallments) {
      const loans = (fam.loans ?? []).filter((l) => l.owner === profile.id);
      card.append(el('div', { class: 'section-title' }, '📆 Cicilan'), loans.length ? el('div', {}, ...loans.map((l) => el('div', {}, `${l.item}: ${l.per} koin × ${l.left} hari lagi${l.late ? ` (telat ${l.late})` : ''}`))) : el('div', { class: 'hint' }, 'Tidak ada cicilan.'));
      card.append(el('div', { class: 'section-title' }, '💼 Kerja jadi pegawai bank'),
        btn('Hitung bunga & cicilan nasabah (5 soal)', () => { closeScreen(); game.startWork(profile, ['bank', 'diskon'], 'Pegawai Bank'); }, { cls: 'btn' }));
    }
    if (fam.ownedBig.includes('kafe')) card.append(el('p', { class: 'hint' }, '☕ Kafe keluarga memberi +40 koin ke dana keluarga tiap hari.'));
    if (band === 'kecil') card.append(el('p', { class: 'hint' }, 'Isi celengan untuk beli kucing atau sepeda!'));
  };
  render();
  openScreen(card, { onClose: () => game.persist() });
  audio.speak(band === 'kecil' ? 'Ayo isi celengan!' : 'Selamat datang di bank.');
}

export { outfitMatch, clothById };
