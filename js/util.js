// Kleine Helfer für alle Module
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Formel: Ziffern tiefstellen ("H2O"), nach ^ steht die Ladung hochgestellt ("MnO4^-")
export const fm = (f) => { const [a, q] = String(f).split('^'); return esc(a).replace(/(\d+)/g, (d, _, i, t) => (t[i - 1] === '#' ? d : `<sub>${d}</sub>`)) + (q ? `<sup>${esc(q).replace('-', '−')}</sup>` : ''); };
// Reiner Text für Auswahlfelder (dort ist kein HTML möglich)
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
export const plain = (s) => String(s ?? '').replace(/\{([^}]+)\}/g, (_, f) => { const [a, q] = f.split('^'); return a.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]) + (q ? [...q].map((c) => SUP[c] || c).join('') : ''); }).replace(/<[^>]+>/g, '');
// Text mit {Formel}-Markierungen (Inhalte stammen aus data.js, sind also vertrauenswürdig)
export const rich = (s) => String(s ?? '').replace(/\{([^}]+)\}/g, (_, f) => `<span class="f">${fm(f)}</span>`);

export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}

export function shuffle(a, rnd = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Reproduzierbarer Zufall (gleiche Fragen für beide Seiten im Duell)
export function rng(seed) {
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const de = (n, d = 0) => Number(n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });

export function toast(msg, kind = '') {
  let box = $('#toasts');
  if (!box) { box = h('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.append(box); }
  const t = h('div', { class: 'toast ' + kind, html: msg });
  box.append(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3100);
}

export function modal(contentEl, { closable = true } = {}) {
  const wrap = h('div', { class: 'modal-wrap', role: 'dialog', 'aria-modal': 'true' });
  const box = h('div', { class: 'modal' }, contentEl);
  wrap.append(box);
  const close = () => wrap.remove();
  if (closable) {
    box.prepend(h('button', { class: 'modal-x', 'aria-label': 'Schließen', onclick: close }, '×'));
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  }
  document.body.append(wrap);
  return close;
}

// Konfetti (respektiert "Bewegung reduzieren")
export function confetti(n = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#9bbf5a', '#e39a93', '#e0a326', '#3f6fa0', '#5e8a2a', '#f4d35e'];
  const c = h('canvas', { class: 'confetti' });
  document.body.append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d');
  const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[Math.floor(Math.random() * cols.length)] }));
  let f = 0;
  (function tick() {
    g.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); }
    if (++f < 150) requestAnimationFrame(tick); else c.remove();
  })();
}

// Töne (kurz, leise, abschaltbar)
let actx = null;
export const sound = { on: localStorage.getItem('sb10-sound') !== '0' };
export function beep(kind) {
  if (!sound.on) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { ok: [660, 880], bad: [220, 160], win: [523, 659, 784, 1046], tick: [990] }[kind] || [440];
    notes.forEach((fq, i) => {
      const o = actx.createOscillator(), gn = actx.createGain();
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = fq;
      const t0 = actx.currentTime + i * .09;
      gn.gain.setValueAtTime(.0001, t0); gn.gain.exponentialRampToValueAtTime(.08, t0 + .01); gn.gain.exponentialRampToValueAtTime(.0001, t0 + .16);
      o.connect(gn).connect(actx.destination); o.start(t0); o.stop(t0 + .18);
    });
  } catch { /* ohne Ton weiter */ }
}
