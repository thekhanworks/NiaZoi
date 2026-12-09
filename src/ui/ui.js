// Helper DOM kecil + tumpukan layar (skill game-ui-ux: screen stack, bukan boolean).
import { audio } from '../engine/audio.js';

export const root = () => document.getElementById('ui');

export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
}

/** Tombol yang membacakan labelnya saat disentuh lama (untuk anak yang belum membaca). */
export function btn(label, onClick, { cls = 'btn', speak = null, title = null } = {}) {
  const b = el('button', { class: cls, title: title ?? (typeof label === 'string' ? label : null) }, label);
  b.addEventListener('click', (e) => { audio.click(); onClick?.(e); });
  if (speak) b.addEventListener('mouseenter', () => { if (document.body.classList.contains('kid')) audio.speak(speak); });
  return b;
}

const stack = [];
export function openScreen(node, { onClose = null, dismissable = true } = {}) {
  const wrap = el('div', { class: 'screen' }, node);
  if (dismissable) wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) closeScreen(); });
  root().append(wrap);
  stack.push({ wrap, onClose });
  focusFirst(wrap);
  return wrap;
}

export function closeScreen() {
  const top = stack.pop();
  if (!top) return;
  top.wrap.remove();
  top.onClose?.();
  if (stack.length) focusFirst(stack[stack.length - 1].wrap);
}

export function closeAll() { while (stack.length) closeScreen(); }
export const screenOpen = () => stack.length > 0;

function focusFirst(node) {
  const f = node.querySelector('button, input, select');
  f?.focus({ preventScroll: true });
}

export function closeButton() {
  return btn('✕', () => closeScreen(), { cls: 'close-x', speak: 'Tutup', title: 'Tutup' });
}

let toastBox = null;
export function toast(text, { good = false, speak = false, ms = 2600 } = {}) {
  if (!toastBox) { toastBox = el('div', { class: 'toasts' }); root().append(toastBox); }
  const t = el('div', { class: `toast${good ? ' good' : ''}` }, text);
  toastBox.append(t);
  if (speak) audio.speak(typeof speak === 'string' ? speak : text.replace(/[^\p{L}\p{N}\s.,!?]/gu, ''));
  setTimeout(() => t.remove(), ms);
}

/** Animasi koin terbang ke dompet. */
export function coinFly(n, from = null) {
  const target = document.querySelector('.pill .coin');
  if (!target) return;
  const tr = target.getBoundingClientRect();
  const x0 = from?.x ?? window.innerWidth / 2, y0 = from?.y ?? window.innerHeight / 2;
  for (let i = 0; i < Math.min(n, 8); i++) {
    const c = el('div', { class: 'coinfly', style: { left: `${x0}px`, top: `${y0}px` } }, '🪙');
    root().append(c);
    setTimeout(() => { c.style.left = `${tr.left}px`; c.style.top = `${tr.top}px`; c.style.opacity = '0.3'; }, 30 + i * 70);
    setTimeout(() => c.remove(), 1100 + i * 70);
  }
}
