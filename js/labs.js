// Virtuelle Labore. renderLab(box, id, onProgress) -> { destroy() }
//  onProgress(anzahl) meldet den Fortschritt; LAB_NEED = benötigte Anzahl
import { h, rich, de, beep } from './util.js';
import { sp, SP, SPF } from './teilchen.js';

export const LAB_NEED = { faehre: 4, vn: 4, titrE: 2, titrS: 2 };

export function renderLab(box, id, onProgress) {
  const fn = { faehre, vn, titrE: (b, o) => titr(b, o, 'E'), titrS: (b, o) => titr(b, o, 'S') }[id];
  return fn(box, onProgress);
}

// =====================================================================
//  1) Protonen-Fähre
// =====================================================================
const REAKT = [
  { id: 'hcl', chip: '{HCl} + {H2O}', a: ['HCl', 'H2O'], don: 0, prod: ['Cl-', 'H3O+'], arrow: '→', gl: '{HCl} + {H2O} → {Cl^-} + {H3O^+}',
    txt: '{HCl} ist die <b>Säure</b> (gibt das Proton ab), {H2O} ist die <b>Base</b> (nimmt es am freien Elektronenpaar auf).' },
  { id: 'nh3', chip: '{NH3} + {H2O}', a: ['NH3', 'H2O'], don: 1, prod: ['NH4+', 'OH-'], arrow: '⇌', gl: '{NH3} + {H2O} ⇌ {NH4^+} + {OH^-}',
    txt: 'Überraschung: Hier ist das <b>Wasser die Säure</b> (gibt ein Proton ab) und {NH3} die <b>Base</b> (nimmt es auf). Der Doppelpfeil ⇌ heißt: Es reagiert nur ein Teil der Moleküle.' },
  { id: 'hac', chip: '{CH3COOH} + {H2O}', a: ['HAc', 'H2O'], don: 0, prod: ['Ac-', 'H3O+'], arrow: '⇌', gl: '{CH3COOH} + {H2O} ⇌ {CH3COO^-} + {H3O^+}',
    txt: '{CH3COOH} (Essigsäure) ist die <b>Säure</b>, {H2O} die <b>Base</b>. Das abgegebene Proton stammt aus der {OH}-Gruppe. Nur ein kleiner Teil der Moleküle reagiert (⇌).' },
  { id: 'neut', chip: '{H3O^+} + {OH^-}', a: ['H3O+', 'OH-'], don: 0, prod: ['H2O', 'H2O'], arrow: '→', gl: '{H3O^+} + {OH^-} → 2 {H2O}',
    txt: '{H3O^+} ist die <b>Säure</b>, {OH^-} die <b>Base</b>. Das ist die <b>Neutralisation</b>: Ein Proton wandert, es entstehen zwei {H2O}.' },
  { id: 'salm', chip: '{HCl} + {NH3}', a: ['HCl', 'NH3'], don: 0, prod: ['Cl-', 'NH4+'], arrow: '→', gl: '{HCl} + {NH3} → {Cl^-} + {NH4^+}',
    txt: 'Auch <b>ohne Wasser</b> geht es: {HCl} gibt das Proton an {NH3} ab. Es entsteht Ammoniumchlorid, ein weißer Salznebel.' },
  { id: 'amm', chip: '{NH4^+} + {OH^-}', a: ['NH4+', 'OH-'], don: 0, prod: ['NH3', 'H2O'], arrow: '→', gl: '{NH4^+} + {OH^-} → {NH3} + {H2O}',
    txt: '{NH4^+} gibt ein Proton ab (Säure), {OH^-} nimmt es auf (Base). Es entsteht {NH3}: Das riecht man.' },
];
const SC = 1.55, POS = [[140, 105], [420, 105]];

function faehre(box, onProgress) {
  const done = new Set();
  let cur = 0, locked = false;
  const tabs = h('div', { class: 'ftabs' });
  const stage = h('div', { class: 'fstage' });
  const out = h('div', { class: 'fout', 'aria-live': 'polite' });
  const chips = REAKT.map((r, i) => {
    const b = h('button', { type: 'button', class: 'fchip', html: rich(r.chip), onclick: () => pick(i) });
    tabs.append(b); return b;
  });
  box.append(h('div', { class: 'lab faehre' }, tabs, stage, out));

  function pick(i) { cur = i; locked = false; scene(); }
  function updTabs() { chips.forEach((c, i) => { c.classList.toggle('sel', i === cur); c.classList.toggle('ok', done.has(i)); }); }
  function scene() {
    const r = REAKT[cur];
    updTabs();
    stage.innerHTML = `<svg viewBox="0 0 560 190" role="group" aria-label="Zwei Teilchen. Klicke das H-Atom, das als Proton wandert.">
      ${sp(r.a[0], POS[0][0], POS[0][1], { s: SC, click: 1 })}<text x="280" y="112" class="pls big">+</text>${sp(r.a[1], POS[1][0], POS[1][1], { s: SC, click: 1 })}
      <text x="${POS[0][0]}" y="178" class="lbl" text-anchor="middle">${SP[r.a[0]].name}</text><text x="${POS[1][0]}" y="178" class="lbl" text-anchor="middle">${SP[r.a[1]].name}</text></svg>`;
    out.className = 'fout';
    out.innerHTML = done.has(cur) ? '' : '👆 <b>Welches H-Atom wandert als Proton?</b> Klicke darauf. Tipp: Der Empfänger bindet es mit einem freien Elektronenpaar (im Bild ein Strich am Atom).';
    stage.querySelectorAll('.at.ha').forEach((g) => {
      const go = () => click(g);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  function click(g) {
    if (locked) return;
    const r = REAKT[cur];
    const sps = [...stage.querySelectorAll('g.sp')];
    const idx = sps.indexOf(g.closest('g.sp'));
    if (idx !== r.don) {
      beep('bad'); g.classList.remove('shake'); void g.getBoundingClientRect(); g.classList.add('shake');
      out.className = 'fout bad';
      out.innerHTML = '❌ Dieses H-Atom bleibt fest. ' + (SP[r.a[idx]].lp && SP[r.a[idx]].lp.length ? `${rich(SPF[r.a[idx]])} nimmt hier das Proton mit einem freien Elektronenpaar auf: Es ist der <b>Empfänger</b>, nicht der Geber.` : 'Suche das Teilchen, das sein H als Proton abgibt.');
      return;
    }
    locked = true;
    const acc = 1 - r.don, ai = +g.dataset.i;
    const at = SP[r.a[r.don]].atoms[ai], dk = SP[r.a[acc]].dock;
    const dx = (POS[acc][0] + SC * dk[0]) - (POS[r.don][0] + SC * at[1]), dy = (POS[acc][1] + SC * dk[1]) - (POS[r.don][1] + SC * at[2]);
    g.classList.add('fly'); g.style.transform = `translate(${dx / SC}px, ${dy / SC}px)`;
    beep('tick');
    setTimeout(() => finish(r), 1100);
  }
  function finish(r) {
    beep('ok');
    const rolle = (i) => (i === r.don ? 'Säure (Donator)' : 'Base (Akzeptor)');
    stage.innerHTML = `<svg viewBox="0 0 560 190" role="img" aria-label="Produkte der Reaktion">
      ${sp(r.prod[0], POS[0][0], POS[0][1], { s: SC })}<text x="280" y="112" class="pls big">+</text>${sp(r.prod[1], POS[1][0], POS[1][1], { s: SC })}
      <text x="${POS[0][0]}" y="178" class="lbl b" text-anchor="middle">vorher: ${rolle(0)}</text><text x="${POS[1][0]}" y="178" class="lbl b" text-anchor="middle">vorher: ${rolle(1)}</text></svg>`;
    out.className = 'fout good';
    out.innerHTML = `✅ <b>Richtig!</b> <span class="gl">${rich(r.gl)}</span><br>${rich(r.txt)}`;
    if (!done.has(cur)) { done.add(cur); onProgress(done.size); }
    updTabs();
    const nxt = REAKT.findIndex((_, i) => !done.has(i));
    if (nxt >= 0) out.append(h('div', {}, h('button', { class: 'btn sm', type: 'button', onclick: () => pick(nxt) }, 'Nächste Reaktion ➜')));
  }
  scene(); onProgress(0);
  return { destroy() {} };
}

// =====================================================================
//  2) Verdünnen oder neutralisieren?
// =====================================================================
const PHCOL = [[0, '#e5372b'], [2, '#f07a2b'], [4, '#f4b730'], [5.5, '#d8d43a'], [6.5, '#6fbf5a'], [7.5, '#3fae7a'], [9, '#2f8fbf'], [11, '#4f5fbf'], [13, '#7a3fa8']];
function phColor(ph) {
  for (let i = 1; i < PHCOL.length; i++) if (ph <= PHCOL[i][0]) { const [a, ca] = PHCOL[i - 1], [b, cb] = PHCOL[i]; const f = (ph - a) / (b - a); return mix(ca, cb, f); }
  return PHCOL[PHCOL.length - 1][1];
}
function mix(a, b, f) { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',')})`; }
const KW = 1e-14;
function phWert(nH, nOH, V) {
  const n = nH - nOH; if (n === 0) return 7;
  const c = Math.abs(n) / V, x = (c + Math.sqrt(c * c + 4 * KW)) / 2;
  return n > 0 ? -Math.log10(x) : 14 + Math.log10(x);
}
const volTxt = (V) => (V < 1000 ? `${de(V, V % 1 ? 1 : 0)} mL` : V < 1e6 ? `${de(V / 1000, V % 1000 ? 1 : 0)} L` : `${de(V / 1e6, 0)} m³`);

function vn(box, onProgress) {
  let nH, nOH, V, dil, nNa, ever = new Set();
  const reset = () => { nH = 10; nOH = 0; V = 100; dil = 0; nNa = 0; };
  reset();
  const slots = []; // feste Positionen im Becherglas
  for (let k = 0; k < 44; k++) slots.push([((k * 61) % 100) / 100, ((k * 37 + (k % 3) * 9) % 100) / 100]);
  const stage = h('div', { class: 'vnstage' });
  const ctrl = h('div', { class: 'vnctrl' });
  const out = h('div', { class: 'fout', 'aria-live': 'polite' });
  const goals = h('ul', { class: 'goals' });
  const bW = h('button', { class: 'btn', type: 'button', onclick: () => { dil++; V *= 10; msg('w'); draw(); } }, '💧 Wasser zugeben: Volumen ×10');
  const bL = h('button', { class: 'btn', type: 'button', onclick: () => { V += 10; nNa++; if (nH > 0) nH--; else nOH++; msg('l'); draw(); } }, '➕ 10 mL Natronlauge (0,1 mol/L)');
  const bR = h('button', { class: 'btn ghost', type: 'button', onclick: () => { reset(); out.className = 'fout'; out.textContent = 'Neu gestartet: 100 mL Salzsäure, pH 1.'; draw(); } }, '↺ Neu starten');
  ctrl.append(bW, bL, bR);
  box.append(h('div', { class: 'lab vn' }, h('div', { class: 'vnrow' }, stage, h('div', {}, ctrl, goals)), out));
  const G = ['① mehr als 2-mal verdünnt', '② nur mit Wasser pH 6 erreicht', '③ mit Lauge genau pH 7 erreicht', '④ zu viel Lauge (alkalisch)'];
  function msg(w) {
    const ph = phWert(nH, nOH, V);
    out.className = 'fout';
    if (w === 'w') out.innerHTML = `💧 Volumen ${volTxt(V)}: Es sind immer noch <b>${nH} H₃O⁺</b>-Teilchen, aber sie verteilen sich auf mehr Wasser. pH = ${de(ph, 2)}.`;
    else if (nH === 0 && nOH === 0) out.innerHTML = `⚖️ <b>Genau neutral!</b> Alle {H3O^+} haben ein Proton an {OH^-} abgegeben: 2 {H2O}. pH = 7.`.replace(/\{([^}]+)\}/g, (_, f) => rich(`{${f}}`));
    else if (nOH > 0) out.innerHTML = `⚠️ Zu viel Lauge: <b>${nOH} {OH^-}</b> sind übrig, die Lösung ist alkalisch (pH ${de(ph, 1)}).`.replace(/\{([^}]+)\}/g, (_, f) => rich(`{${f}}`));
    else out.innerHTML = `➕ Ein {OH^-} hat ein Proton von einem {H3O^+} übernommen. Es sind nur noch <b>${nH} H₃O⁺</b> übrig. pH = ${de(ph, 2)}.`.replace(/\{([^}]+)\}/g, (_, f) => rich(`{${f}}`));
  }
  function draw() {
    const ph = phWert(nH, nOH, V), col = phColor(ph);
    const lvl = 120 + Math.min(1, Math.log10(V / 100) / 6) * 55; // Füllstand
    const parts = [];
    let k = 0;
    const put = (n, txt, fill) => { for (let i = 0; i < n && k < slots.length; i++, k++) { const x = 36 + slots[k][0] * 258, y = 240 - lvl + 16 + slots[k][1] * (lvl - 34); parts.push(`<g><circle cx="${x}" cy="${y}" r="9" fill="${fill}" stroke="rgba(0,0,0,.25)"/><text x="${x}" y="${y + 3.5}" class="atx" font-size="10" fill="#fff">${txt}</text></g>`); } };
    put(nH, '+', '#3f6fa0'); put(nOH, '−', '#c0392b');
    stage.innerHTML = `<svg viewBox="0 0 330 260" role="img" aria-label="Becherglas mit ${nH} Oxonium-Ionen, pH ${de(ph, 2)}">
      <rect x="22" y="${240 - lvl}" width="286" height="${lvl}" rx="6" fill="${col}" opacity=".55"/>
      <path d="M20 40 L26 244 H304 L310 40" fill="none" stroke="#7d776f" stroke-width="4"/>
      ${parts.join('')}
      <text x="165" y="26" text-anchor="middle" class="lbl b">Volumen: ${volTxt(V)}</text></svg>
      <div class="phbox" style="--c:${col}"><span>pH</span><b>${de(ph, 2)}</b></div>
      <div class="phbar" aria-hidden="true"><i style="left:${Math.max(0, Math.min(100, ph / 14 * 100))}%"></i></div>
      <div class="phleg"><span>0 sauer</span><span>7</span><span>14 alkalisch</span></div>`;
    bW.disabled = dil >= 7;
    // Laborziele
    if (dil >= 3) ever.add(0);
    if (nNa === 0 && ph >= 6) ever.add(1);
    if (nNa > 0 && nH === 0 && nOH === 0) ever.add(2);
    if (nOH > 0 && ph > 8) ever.add(3);
    goals.innerHTML = '';
    G.forEach((t, i) => goals.append(h('li', { class: ever.has(i) ? 'ok' : '' }, (ever.has(i) ? '✅ ' : '⬜ ') + t)));
    onProgress(ever.size);
  }
  draw();
  return { destroy() {} };
}

// =====================================================================
//  3) Titrations-Labor
// =====================================================================
const KA = 1.75e-5;
const phSaeure = (k, c) => (k === 'HCl' ? -Math.log10(c) : -Math.log10((-KA + Math.sqrt(KA * KA + 4 * KA * c)) / 2));
const PROBEN = {
  E: [{ id: 'A', name: 'Probe A', c: 0.10, k: 'HAc', sub: 'Essig, 1:10 vorverdünnt' }, { id: 'B', name: 'Probe B', c: 0.05, k: 'HAc', sub: 'Essig, stärker verdünnt' }],
  S: [{ id: 'HCl', name: 'Salzsäure', c: 0.10, k: 'HCl', sub: '0,1 mol/L' }, { id: 'HAc', name: 'Essigsäure', c: 0.10, k: 'HAc', sub: '0,1 mol/L' }],
};
const PROBE_V = 20, LAUGE_C = 0.1, VMAX = 50;

function titr(box, onProgress, set) {
  const P = PROBEN[set].map((p) => ({ ...p, veq: Math.round((p.c * PROBE_V / LAUGE_C) * 10) / 10, ph: phSaeure(p.k, p.c), V: 0, gemessen: false, res: null }));
  let cur = 0;
  const tabs = h('div', { class: 'ftabs' });
  const stage = h('div', { class: 'tstage' });
  const ctrl = h('div', { class: 'tctrl' });
  const out = h('div', { class: 'fout', 'aria-live': 'polite' });
  const table = h('table', { class: 'ttab' });
  const chips = P.map((p, i) => { const b = h('button', { type: 'button', class: 'fchip', onclick: () => { cur = i; draw(); } }, h('b', {}, p.name), h('small', {}, ' ' + p.sub)); tabs.append(b); return b; });
  box.append(h('div', { class: 'lab titr' }, tabs, h('div', { class: 'trow' }, stage, ctrl), out, table));

  const add = (dv) => { const p = P[cur]; if (p.res) return; p.V = Math.min(VMAX, Math.round((p.V + dv) * 10) / 10); check(); };
  const bPH = h('button', { class: 'btn', type: 'button', onclick: () => { const p = P[cur]; p.gemessen = true; beep('tick'); out.className = 'fout'; out.innerHTML = `📟 Anfangs-pH von ${p.name}: <b>${de(p.ph, 2)}</b>`; draw(true); } }, '📟 Anfangs-pH messen');
  const b5 = h('button', { class: 'btn', type: 'button', onclick: () => add(5) }, '+ 5 mL');
  const b1 = h('button', { class: 'btn', type: 'button', onclick: () => add(1) }, '+ 1 mL');
  const b02 = h('button', { class: 'btn', type: 'button', onclick: () => add(0.2) }, '+ 0,2 mL');
  const bRes = h('button', { class: 'btn primary', type: 'button', onclick: () => note() }, '📝 Verbrauch notieren');
  const bNew = h('button', { class: 'btn ghost', type: 'button', onclick: () => { const p = P[cur]; if (p.res) return; p.V = 0; out.className = 'fout'; out.textContent = 'Neu angesetzt: Bürette wieder bei 0 mL.'; draw(true); } }, '↺ Bürette neu füllen');
  ctrl.append(h('p', { class: 'note' }, `Vorlage: ${PROBE_V} mL Probe + 3 Tropfen Phenolphthalein. Titriert wird mit Natronlauge ${de(LAUGE_C, 1)} mol/L.`), bPH, h('div', { class: 'row-btns' }, b5, b1, b02), bRes, bNew);

  function pink(p) { return p.V >= p.veq - 1e-9; }
  function check() {
    const p = P[cur];
    if (pink(p)) {
      beep('ok');
      out.className = p.V - p.veq <= 1.0 ? 'fout good' : 'fout bad';
      out.innerHTML = p.V - p.veq <= 1.0 ? `🌸 <b>Umschlag!</b> Das erste bleibende Rosa: Verbrauch ≈ <b>${de(p.V, 1)} mL</b>. Notiere den Verbrauch.` : `🌸 Zu weit titriert (${de(p.V, 1)} mL). Der Umschlag lag früher. Fülle die Bürette neu und titriere die letzten Milliliter in kleinen Schritten.`;
    } else { out.className = 'fout'; out.textContent = ''; }
    draw(true);
  }
  function note() {
    const p = P[cur];
    if (p.res) return;
    if (!p.gemessen) { out.className = 'fout bad'; out.innerHTML = '❌ Miss zuerst den <b>Anfangs-pH</b> (vor dem Titrieren).'; return; }
    if (!pink(p)) { out.className = 'fout bad'; out.innerHTML = '❌ Noch kein bleibendes Rosa. Tropfe weiter Lauge zu.'; return; }
    if (p.V - p.veq > 1.0) { out.className = 'fout bad'; out.innerHTML = '❌ Zu weit titriert. Fülle die Bürette neu.'; return; }
    p.res = p.V; beep('win');
    out.className = 'fout good'; out.innerHTML = `✅ ${p.name} gespeichert: Verbrauch ${de(p.V, 1)} mL, Anfangs-pH ${de(p.ph, 2)}.`;
    const nxt = P.findIndex((x) => !x.res); if (nxt >= 0) out.append(h('div', {}, h('button', { class: 'btn sm', type: 'button', onclick: () => { cur = nxt; draw(); } }, 'Nächste Probe ➜')));
    draw(true);
    onProgress(P.filter((x) => x.res).length);
  }
  function draw(keep) {
    const p = P[cur];
    if (!keep) { out.className = 'fout'; out.textContent = ''; }
    chips.forEach((c, i) => { c.classList.toggle('sel', i === cur); c.classList.toggle('ok', !!P[i].res); });
    const liq = pink(p) ? '#e8479b' : '#e3eef4', op = pink(p) ? Math.min(.9, .45 + (p.V - p.veq) * .1) : .8;
    stage.innerHTML = `<svg viewBox="0 0 300 280" role="img" aria-label="Bürette und Erlenmeyerkolben. Bürettenstand ${de(p.V, 1)} Milliliter. Die Lösung ist ${pink(p) ? 'rosa' : 'farblos'}.">
      <rect x="40" y="14" width="26" height="136" rx="4" fill="#f7fafc" stroke="#7d776f" stroke-width="2.5"/><rect x="42" y="${16 + p.V / VMAX * 130}" width="22" height="${130 - p.V / VMAX * 130}" fill="#cfe3ee"/>
      ${[0, 10, 20, 30, 40, 50].map((m) => `<line x1="66" y1="${16 + m / VMAX * 130}" x2="74" y2="${16 + m / VMAX * 130}" stroke="#7d776f"/><text x="78" y="${20 + m / VMAX * 130}" class="lbl" font-size="10">${m}</text>`).join('')}
      <polygon points="45,154 61,154 55,168 51,168" fill="#7d776f"/>
      ${p.V > 0 && !pink(p) ? '<circle cx="53" cy="178" r="3" fill="#cfe3ee" stroke="#7d776f"/>' : ''}
      <path d="M170 140 L132 244 Q128 262 148 262 H232 Q252 262 248 244 L210 140 Z" fill="${liq}" fill-opacity="${op}" stroke="#7d776f" stroke-width="3"/>
      <rect x="168" y="124" width="44" height="18" rx="3" fill="#fff" stroke="#7d776f" stroke-width="2.5"/>
      <text x="190" y="228" text-anchor="middle" class="lbl b">${p.name}</text>
      <text x="8" y="200" class="lbl b" font-size="13">V = ${de(p.V, 1)} mL</text></svg>`;
    bRes.disabled = !!p.res; [bPH, b5, b1, b02, bNew].forEach((b) => (b.disabled = !!p.res));
    table.innerHTML = '';
    table.append(h('thead', {}, h('tr', {}, h('th', {}, 'Probe'), h('th', {}, 'Anfangs-pH'), h('th', {}, 'Verbrauch (0,1 mol/L Lauge)'))),
      h('tbody', {}, ...P.map((x) => h('tr', {}, h('td', {}, x.name), h('td', {}, x.gemessen ? de(x.ph, 2) : '–'), h('td', {}, x.res != null ? `${de(x.res, 1)} mL` : '–')))));
  }
  draw(); onProgress(0);
  return { destroy() {} };
}
