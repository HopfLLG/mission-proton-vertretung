// Teilchenbilder (SVG) für Info-Seiten und das Labor „Protonen-Fähre“.
// Jede Teilchenart: Atome [Element, x, y, Beschriftung?], Bindungen [i, j, doppelt?],
// freie Elektronenpaare als Striche (lp: [Atom-Index, Richtung in Grad], ein Strich = ein Paar), Ladung q (Position qp) und Andockstelle des Protons (dock).
const FARBE = { H: '#f3f1ec', O: '#d9534f', N: '#5b7fc4', Cl: '#5fb35a', C: '#4a4541', X: '#b9b2a6' };
const RAD = { H: 8, O: 13, N: 13, Cl: 16, C: 12, X: 16 };
const DUNKEL = new Set(['C', 'N', 'O']);

export const SP = {
  H2O: { name: 'Wasser', atoms: [['O', 0, 0], ['H', -17, 13], ['H', 17, 13]], bonds: [[0, 1], [0, 2]], lp: [[0, 235], [0, 305]], dock: [0, -22] },
  HCl: { name: 'Chlorwasserstoff', atoms: [['H', -28, 0], ['Cl', 0, 0]], bonds: [[0, 1]], lp: [[1, 270], [1, 0], [1, 90]], dock: [26, 0] },
  NH3: { name: 'Ammoniak', atoms: [['N', 0, 0], ['H', -18, 12], ['H', 18, 12], ['H', 0, 25]], bonds: [[0, 1], [0, 2], [0, 3]], lp: [[0, 270]], dock: [0, -22] },
  'H3O+': { name: 'Oxonium-Ion', atoms: [['O', 0, 0], ['H', -18, 12], ['H', 18, 12], ['H', 0, -23]], bonds: [[0, 1], [0, 2], [0, 3]], lp: [[0, 90]], q: '+', qp: [30, -22] },
  'OH-': { name: 'Hydroxid-Ion', atoms: [['O', 0, 0], ['H', 0, 23]], bonds: [[0, 1]], lp: [[0, 180], [0, 270], [0, 0]], dock: [0, -23], q: '−', qp: [28, -20] },
  'NH4+': { name: 'Ammonium-Ion', atoms: [['N', 0, 0], ['H', -20, -15], ['H', 20, -15], ['H', -20, 16], ['H', 20, 16]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], lp: [], q: '+', qp: [34, -28] },
  'Cl-': { name: 'Chlorid-Ion', atoms: [['Cl', 0, 0]], bonds: [], lp: [[0, 0], [0, 90], [0, 180], [0, 270]], q: '−', qp: [26, -22] },
  CH4: { name: 'Methan', atoms: [['C', 0, 0], ['H', -20, -15], ['H', 20, -15], ['H', -20, 16], ['H', 20, 16]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], lp: [] },
  HAc: { name: 'Essigsäure', atoms: [['X', -42, 12, 'CH₃'], ['C', -12, 0], ['O', -12, -26], ['O', 18, 12], ['H', 36, 25]], bonds: [[0, 1], [1, 2, 1], [1, 3], [3, 4]], lp: [[2, 205], [2, 335], [3, 119], [3, 299]], dock: [-30, -34] },
  'Ac-': { name: 'Acetat-Ion', atoms: [['X', -42, 12, 'CH₃'], ['C', -12, 0], ['O', -12, -26], ['O', 18, 12]], bonds: [[0, 1], [1, 2, 1], [1, 3]], lp: [[2, 205], [2, 335], [3, 292], [3, 22], [3, 112]], q: '−', qp: [43, -11] },
};
// Reihenfolge der Teilchenzeichnung für Kurzbeschriftungen
export const SPF = { H2O: '{H2O}', HCl: '{HCl}', NH3: '{NH3}', 'H3O+': '{H3O^+}', 'OH-': '{OH^-}', 'NH4+': '{NH4^+}', 'Cl-': '{Cl^-}', HAc: '{CH3COOH}', 'Ac-': '{CH3COO^-}', CH4: '{CH4}' };

// SVG-Gruppe eines Teilchens. opt: s (Maßstab), hid (Index eines Atoms, das fehlt), mark (Klasse)
export function sp(id, x, y, opt = {}) {
  const S = SP[id], s = opt.s || 1;
  let g = `<g class="sp ${opt.cls || ''}" data-sp="${id}" transform="translate(${x} ${y}) scale(${s})">`;
  S.bonds.forEach(([i, j, dbl]) => {
    const a = S.atoms[i], b = S.atoms[j];
    if (dbl) {
      const dx = b[1] - a[1], dy = b[2] - a[2], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 3, ny = dx / L * 3;
      g += `<line x1="${a[1] + nx}" y1="${a[2] + ny}" x2="${b[1] + nx}" y2="${b[2] + ny}" class="bd"/><line x1="${a[1] - nx}" y1="${a[2] - ny}" x2="${b[1] - nx}" y2="${b[2] - ny}" class="bd"/>`;
    } else g += `<line x1="${a[1]}" y1="${a[2]}" x2="${b[1]}" y2="${b[2]}" class="bd"/>`;
  });
  (S.lp || []).forEach(([i, w]) => {
    const [e, ax, ay] = S.atoms[i], r = RAD[e] + 5, b = w * Math.PI / 180;
    g += `<rect x="-7" y="-1.5" width="14" height="3" rx="1.5" class="lp" transform="translate(${(ax + r * Math.cos(b)).toFixed(1)} ${(ay + r * Math.sin(b)).toFixed(1)}) rotate(${w + 90})"/>`;
  });
  S.atoms.forEach(([e, ax, ay, lab], i) => {
    if (opt.hid === i) return;
    const r = lab ? 15 : RAD[e];
    const t = lab || e;
    const kl = opt.click && e === 'H' ? ' role="button" tabindex="0" aria-label="H-Atom (mögliches Proton)"' : '';
    g += `<g class="at ${e === 'H' ? 'ha' : ''}" data-i="${i}"${kl}><circle cx="${ax}" cy="${ay}" r="${r}" fill="${FARBE[e]}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/>`
      + `<text x="${ax}" y="${ay + (e === 'H' ? 3.5 : 4.5)}" class="atx" fill="${DUNKEL.has(e) ? '#fff' : '#222'}" font-size="${lab ? 10 : e === 'H' ? 10 : 13}">${t}</text></g>`;
  });
  if (S.q && !opt.noq) g += `<g class="qb ${S.q === '+' ? 'pos' : 'neg'}"><circle cx="${S.qp[0]}" cy="${S.qp[1]}" r="8"/><text x="${S.qp[0]}" y="${S.qp[1] + 4}">${S.q}</text></g>`;
  return g + '</g>';
}
// Eigenständige Abbildung (viewBox) mit Reaktionspfeil und Beschriftung
export function bild(parts, w, hgt, label) {
  return `<svg viewBox="0 0 ${w} ${hgt}" class="ill tl" role="img" aria-label="${label}">${parts}</svg>`;
}
