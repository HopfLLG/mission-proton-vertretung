// =====================================================================
//  Inhalte: Mission Proton (Chemie Kl. 10, KLP G9 NRW, IF 9: Saure und alkalische Lösungen)
//  Schwerpunkt: Protonenabgabe und -aufnahme (Brønsted), Neutralisation als Protonenübertragung,
//  Verdünnen ≠ Neutralisieren, Essig-Rätsel (pH und Laugenverbrauch).
//  Texte: {H2O} wird als Formel gesetzt, {H3O^+} mit hochgestellter Ladung.
//  mc-Aufgaben: a = Index der richtigen Antwort in opts, fb = Rückmeldung je falscher Option.
//  Doppelpfeil ⇌ bedeutet: die Reaktion läuft nur zum Teil ab (kein Gleichgewichtskonzept in Kl. 10).
// =====================================================================
import { sp, bild } from './teilchen.js';

// ---------------------------------------------------------------------
//  Abbildungen
// ---------------------------------------------------------------------
const pf = (x, arrow = '→') => `<text x="${x}" y="${arrow === '→' ? 60 : 62}" class="arr">${arrow}</text>`;
const plus = (x) => `<text x="${x}" y="58" class="pls">+</text>`;
function reaktion(a, b, pa, pb, arrow = '→', cap = '') {
  const W = 600;
  return bild(`${sp(a, 70, 60)}${plus(150)}${sp(b, 230, 60)}${pf(318, arrow)}${sp(pa, 410, 60)}${plus(490)}${sp(pb, 545, 60)}${cap ? `<text x="${W / 2}" y="125" text-anchor="middle" class="lbl b">${cap}</text>` : ''}`, W, cap ? 135 : 110, 'Reaktionsgleichung mit Teilchenbildern');
}
const pill = (x, y, t, c) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="rgba(0,0,0,.25)"/><text x="${x}" y="${y + 3.5}" class="atx" font-size="10" fill="#fff">${t}</text>`;
const blob = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="9" fill="#b9b2a6" stroke="rgba(0,0,0,.25)"/><text x="${x}" y="${y + 3.5}" class="atx" font-size="9" fill="#222">HAc</text>`;
const becher = (x, y, w, hgt, titel) => `<path d="M${x} ${y} L${x + 6} ${y + hgt} H${x + w - 6} L${x + w} ${y}" fill="none" stroke="#7d776f" stroke-width="3"/><rect x="${x + 4}" y="${y + 22}" width="${w - 8}" height="${hgt - 24}" fill="#e3f1f9" opacity=".7"/><text x="${x + w / 2}" y="${y - 8}" text-anchor="middle" class="lbl">${titel}</text>`;

export const ILL = {
  reaktion,
  hclWasser: reaktion('HCl', 'H2O', 'Cl-', 'H3O+', '→', 'Das H-Atom wandert ohne sein Elektron: nur das Proton wird übertragen.'),
  nh3Wasser: reaktion('NH3', 'H2O', 'NH4+', 'OH-', '⇌', 'Hier gibt das Wasser-Molekül das Proton ab. Der Doppelpfeil ⇌ heißt: Es reagiert nur ein Teil.'),
  neutral: reaktion('H3O+', 'OH-', 'H2O', 'H2O', '→', 'Neutralisation: Ein Proton wandert vom Oxonium-Ion zum Hydroxid-Ion.'),
  salmiak: reaktion('HCl', 'NH3', 'Cl-', 'NH4+', '→', 'Auch ohne Wasser: Chlorwasserstoff-Gas und Ammoniak-Gas bilden weißen Nebel (Ammoniumchlorid).'),
  starkSchwach: bild(`${becher(20, 20, 220, 150, 'Salzsäure 0,1 mol/L')}${becher(300, 20, 220, 150, 'Essigsäure 0,1 mol/L')}
    ${[[60, 80], [110, 100], [160, 75], [200, 110], [80, 135], [140, 140]].map(([x, y]) => pill(x, y, '+', '#3f6fa0') + pill(x + 22, y + 14, '−', '#5fb35a')).join('')}
    ${[[330, 80], [380, 105], [440, 80], [480, 120], [350, 140], [420, 140], [460, 150], [340, 110]].map(([x, y]) => blob(x, y)).join('')}
    ${pill(400, 70, '+', '#3f6fa0')}${pill(424, 84, '−', '#8e6cc7')}
    <text x="130" y="195" text-anchor="middle" class="lbl b">fast alle Teilchen haben ein Proton abgegeben</text><text x="410" y="195" text-anchor="middle" class="lbl b">nur sehr wenige haben ein Proton abgegeben</text>`, 540, 205, 'Links Salzsäure mit vielen Ionen, rechts Essigsäure überwiegend mit unzerlegten Molekülen'),
  voraussetzungS: bild(`${sp('HCl', 90, 62, { s: 1.4 })}${sp('H2O', 250, 62, { s: 1.4 })}${sp('CH4', 410, 62, { s: 1.4 })}
    <text x="90" y="125" text-anchor="middle" class="lbl b">H–Cl: polar</text><text x="250" y="125" text-anchor="middle" class="lbl b">H–O: polar</text><text x="410" y="125" text-anchor="middle" class="lbl">H–C: kaum polar</text>
    <text x="51" y="44" text-anchor="middle" class="dp" font-size="15">δ+</text><text x="90" y="25" text-anchor="middle" class="dp" font-size="15">δ−</text>`, 500, 140, 'Chlorwasserstoff und Wasser haben polare H-Bindungen, Methan nicht'),
  voraussetzungB: bild(`${sp('H2O', 90, 70, { s: 1.5 })}${sp('NH3', 250, 66, { s: 1.5 })}${sp('OH-', 410, 66, { s: 1.5 })}
    <text x="90" y="135" text-anchor="middle" class="lbl b">2 freie Paare</text><text x="250" y="135" text-anchor="middle" class="lbl b">1 freies Paar</text><text x="410" y="135" text-anchor="middle" class="lbl b">3 freie Paare</text>`, 500, 150, 'Wasser, Ammoniak und Hydroxid-Ion mit freien Elektronenpaaren als Striche'),
  proton: bild(`<g transform="translate(110 70)"><circle r="42" fill="#fff" stroke="#8a847c" stroke-width="2" stroke-dasharray="4 5"/><circle r="12" fill="#3f6fa0"/><text y="5" class="atx" font-size="14" fill="#fff">p⁺</text><circle cx="42" cy="0" r="7" fill="#c0392b"/><text x="42" y="3.5" class="atx" font-size="9" fill="#fff">e⁻</text></g>
    <text x="110" y="135" text-anchor="middle" class="lbl">H-Atom: 1 Proton + 1 Elektron</text>
    <text x="230" y="72" class="arr">→</text><text x="230" y="48" text-anchor="middle" class="lbl b">gibt e⁻ ab</text>
    <g transform="translate(350 70)"><circle r="12" fill="#3f6fa0"/><text y="5" class="atx" font-size="14" fill="#fff">p⁺</text></g>
    <text x="350" y="135" text-anchor="middle" class="lbl">H⁺-Ion = ein Proton</text>`, 460, 145, 'Ein Wasserstoff-Atom verliert sein Elektron und wird zum Proton'),
};

// ---------------------------------------------------------------------
//  Stationen
//  Schritt-Typen: info · lab · task
//  Aufgaben-Typen: mc · cls (Kategorien) · pick (je Zeile eigene Optionen) · order · gap · match · self
//  ds = Doppelstunde (1 Brønsted entdecken, 2 Modell anwenden, 3 Essig-Rätsel)
// ---------------------------------------------------------------------
export const STATIONEN = [
  // ================================ Doppelstunde 1 ================================
  {
    id: 'fall', stufe: 'Pflicht', nr: 0, ds: 1, icon: '🕵️', titel: 'Der Fall', kurz: 'Warum braucht eine Säure Wasser?', min: 8,
    ziel: 'Du erklärst, warum saure Lösungen sauer sind, und stellst die Leitfrage der Mission.',
    steps: [
      { k: 'info', h: 'Agentur-Briefing', html: `<p class="lead">Willkommen im Labor, Agent:in! Wir haben einen rätselhaften Fall.</p>
        <p>Trockenes Chlorwasserstoff-Gas ({HCl}) färbt trockenes Indikatorpapier <b>nicht</b>. Sobald Wasser dazukommt, färbt die entstandene Salzsäure das Papier rot, und die Lösung leitet den Strom.</p>
        <p class="mission">🎯 <b>Deine Mission:</b> Finde heute heraus, was beim Lösen in Wasser passiert, wer dabei etwas abgibt und wer es aufnimmt. Danach wendest du dein Wissen auf die Neutralisation an.</p>` },
      { k: 'task', t: 'mc', q: 'Eine saure Lösung enthält hydratisierte Wasserstoff-Ionen. Was ist ein {H^+}-Ion eigentlich?',
        opts: ['Ein Wasserstoff-Atom, das sein Elektron verloren hat', 'Ein Wasserstoff-Atom mit einem zusätzlichen Elektron', 'Ein Wasserstoff-Molekül {H2}', 'Ein Neutron'], a: 0,
        fb: { 1: 'Mit einem zusätzlichen Elektron wäre das Teilchen negativ: {H^-}. Ein {H^+}-Ion ist positiv.', 2: '{H2} ist ein ungeladenes Molekül aus zwei Atomen.', 3: 'Ein Wasserstoff-Atom (ohne Neutron) besteht aus einem Proton und einem Elektron.' },
        ex: 'Das H-Atom besteht aus einem Proton und einem Elektron. Ohne das Elektron bleibt nur das <b>Proton</b>: {H^+} = Proton.' },
      { k: 'task', t: 'mc', q: 'Warum färbt Chlorwasserstoff-Gas trockenes Indikatorpapier nicht, Salzsäure aber schon?',
        opts: ['Erst im Wasser entstehen Ionen, die den Indikator verfärben.', 'Im Gas ist zu wenig Chlorwasserstoff.', 'Wasser ist selbst eine Säure.', 'Das Papier reagiert nur auf Flüssigkeiten.'], a: 0,
        fb: { 1: 'Auch in konzentriertem Gas bleibt trockenes Papier unverändert. Es kommt auf die Teilchen an, die im Wasser entstehen.', 2: 'Reines Wasser ist neutral (pH 7).', 3: 'Der Unterschied liegt nicht am Aggregatzustand, sondern an dem, was mit dem {HCl} im Wasser geschieht.' },
        ex: 'Im Wasser reagieren die {HCl}-Moleküle mit den Wasser-Molekülen: Es entstehen Ionen. Genau das untersuchst du in dieser Mission.' },
      { k: 'info', h: 'Deine Leitfrage', html: `<div class="merk"><b>Leitfrage:</b> Was passiert mit dem H-Atom des {HCl}-Moleküls, wenn es in Wasser gelöst wird? <br>Notiere deine Vermutung in GoodNotes. Du hast schon ein Modell dazu gebaut (Choice-Board). Hier prüfst du es mit der Protonen-Fähre. Schreibe deine Vermutung in GoodNotes.</div>` },
    ],
  },
  {
    id: 'proton', stufe: 'Pflicht', nr: 1, ds: 1, icon: '⚛️', titel: 'Das Proton', kurz: 'Ionen, Ladungen und das wandernde H⁺', min: 8,
    ziel: 'Du erklärst, wie aus einem H-Atom ein Proton wird, und bestimmst die Ladung von Teilchen.',
    steps: [
      { k: 'info', h: 'Ein Proton ist ein nacktes H⁺', html: `${ILL.proton}
        <p>In Wasser bleibt ein einzelnes Proton nicht frei: Es lagert sich an ein Wasser-Molekül an. Dabei entsteht das <b>Oxonium-Ion</b> {H3O^+}. In vielen Büchern steht dafür kurz „{H^+}(aq)“.</p>` },
      { k: 'task', t: 'gap', q: 'Ergänze den Text.',
        text: 'Ein {H^+}-Ion entsteht, wenn ein Wasserstoff-Atom sein [Elektron|Proton|Neutron] abgibt. Es besteht dann nur noch aus einem [Proton|Elektron|Atomkern ohne Ladung]. Dieses Teilchen ist [positiv|negativ|neutral] geladen.',
        ex: 'Ein H-Atom hat ein Proton (+) und ein Elektron (−). Ohne Elektron bleibt +1: das Proton.' },
      { k: 'task', t: 'cls', q: 'Positiv oder negativ geladen? Ordne jedes Teilchen zu.', cats: ['positiv', 'negativ'],
        items: [['{H3O^+} (Oxonium-Ion)', 0], ['{OH^-} (Hydroxid-Ion)', 1], ['{Cl^-} (Chlorid-Ion)', 1], ['{NH4^+} (Ammonium-Ion)', 0], ['{Na^+} (Natrium-Ion)', 0], ['{H^+} (Proton)', 0]],
        ex: 'Merke: Metall-Ionen und Ionen mit „-onium“ im Namen sind positiv. Negative Ionen enden oft auf „-id“ ({Cl^-} Chlorid, {OH^-} Hydroxid).' },
      { k: 'task', t: 'mc', q: 'Das Proton wandert von einem Teilchen A zu einem Teilchen B. Wie ändern sich die Ladungen?',
        opts: ['A wird um eine Ladung negativer, B um eine Ladung positiver.', 'A wird positiver, B negativer.', 'Beide bleiben unverändert.', 'Beide werden positiver.'], a: 0,
        fb: { 1: 'Das Proton ist positiv. Wer es abgibt, verliert eine positive Ladung und wird negativer.', 2: 'Das Proton nimmt seine Ladung mit. Also ändern sich beide Teilchen.', 3: 'Insgesamt bleibt die Ladung erhalten: Was A verliert, bekommt B.' },
        ex: 'Ladungsbilanz: Die Summe der Ladungen ist vor und nach der Reaktion gleich.' },
    ],
  },
  {
    id: 'voraus', stufe: 'Pflicht', nr: 2, icon: '🔑', titel: 'Wer kann was?', kurz: 'Voraussetzungen für Säure und Base, Schritt für Schritt', min: 15,
    ziel: 'Du nennst die Voraussetzungen, unter denen ein Teilchen als Säure (saures H-Atom) und als Base (freies Elektronenpaar) wirken kann, und schreibst sie als Eintrag in GoodNotes auf.',
    steps: [
      { k: 'info', h: 'Schritt 1: Wer kann ein Proton abgeben?', html: `${ILL.voraussetzungS}
        <p>Ein Teilchen kann nur ein Proton abgeben, wenn es überhaupt ein <b>H-Atom</b> hat. Aber nicht jedes H-Atom lässt sich leicht abgeben. Es muss in einer <b>polaren Bindung</b> sitzen: Das H-Atom trägt dann eine positive Teilladung <span class="dp">δ+</span> und lässt sich als {H^+} abspalten. Ein solches H-Atom heißt <b>saures H-Atom</b> („acides H“).</p>
        <p>Du kennst die Regel: <b>ΔEN ≥ 0,5</b> bedeutet polar. EN-Werte: H 2,2 · C 2,6 · N 3,0 · O 3,4 · Cl 3,2.</p>` },
      { k: 'task', t: 'cls', q: 'Schritt 1a: Ist das H-Atom in dieser Bindung ein saures H-Atom (polare Bindung)?', cats: ['saures H (polar)', 'kein saures H'],
        items: [['H–Cl (ΔEN = 1,0)', 0], ['H–O (ΔEN = 1,2)', 0], ['H–N (ΔEN = 0,8)', 0], ['H–C (ΔEN = 0,4)', 1]],
        ex: 'Nur wenn H an ein viel stärker ziehendes Atom (O, N, Cl) gebunden ist, ist die Bindung polar. Bei H–C (ΔEN = 0,4) ist sie nahezu unpolar: kein saures H.' },
      { k: 'task', t: 'cls', q: 'Schritt 1b: Hat das Teilchen ein saures H-Atom?', cats: ['ja', 'nein'],
        items: [['{HCl}', 0], ['{H3O^+}', 0], ['{NH4^+}', 0], ['{H2O}', 0], ['{CH4}: Alle H sind an C gebunden', 1], ['{Cl^-}: Es ist gar kein H-Atom da', 1], ['{Na^+}: Es ist gar kein H-Atom da', 1]],
        ex: 'Ohne H-Atom (wie {Cl^-}, {Na^+}) oder mit nur H–C-Bindungen (wie {CH4}) gibt es nichts, was als Proton abgegeben werden kann.' },
      { k: 'task', t: 'mc', q: 'Schritt 1c: Essigsäure ist {CH3}–C(=O)–O–H. Welches H-Atom wird als Proton abgegeben?',
        opts: ['Das H-Atom an der O–H-Gruppe', 'Alle drei H-Atome an der {CH3}-Gruppe', 'Ein H-Atom an der {CH3}-Gruppe', 'Keines'], a: 0,
        fb: { 1: 'Die H-Atome der {CH3}-Gruppe sitzen an C: H–C ist (fast) unpolar.', 2: 'Auch ein einzelnes H an C ist nicht sauer.', 3: 'Essigsäure ist eine Säure: Das H an O ist ein saures H-Atom.' },
        ex: 'Von vier H-Atomen ist nur das am Sauerstoff sauer (H–O, ΔEN = 1,2).' },
      { k: 'info', h: 'Schritt 2: Wer kann ein Proton aufnehmen?', html: `${ILL.voraussetzungB}
        <p>Das Proton hat <b>keine Elektronen</b> und ist positiv geladen. Damit es sich an ein Teilchen binden kann, muss dieses ein <b>Elektronenpaar liefern</b>, das nicht schon in einer Bindung steckt: ein <b>freies Elektronenpaar</b> (in der Zeichnung ein Strich am Atom: ein Strich = ein Paar).</p>` },
      { k: 'task', t: 'mc', q: 'Schritt 2a: Warum braucht eine Base ein freies Elektronenpaar?',
        opts: ['Das Proton bringt keine Elektronen mit. Das freie Paar bildet die neue Bindung zum Proton.', 'Damit das Teilchen negativ wird.', 'Damit das Teilchen ein H-Atom hat.', 'Damit das Proton sein Elektron zurückbekommt.'], a: 0,
        fb: { 1: 'Es muss nicht negativ sein, auch {NH3} ist neutral und nimmt Protonen auf.', 2: 'Ein H-Atom braucht die Säure, nicht die Base.', 3: 'Das Proton hat nie ein Elektron: {H^+} ist ein H-Atom ohne Elektron.' },
        ex: 'Beide Elektronen der neuen Bindung kommen vom Teilchen mit dem freien Paar.' },
      { k: 'task', t: 'cls', q: 'Schritt 2b: Hat das Teilchen ein freies Elektronenpaar?', cats: ['ja', 'nein'],
        items: [['{H2O} (am O-Atom)', 0], ['{NH3} (am N-Atom)', 0], ['{OH^-} (am O-Atom)', 0], ['{NH4^+}: Alle Elektronenpaare stecken in Bindungen', 1], ['{CH4}: Alle Elektronenpaare stecken in Bindungen', 1], ['{Na^+}: Es ist kein Atom mit Elektronenpaar frei', 1]],
        ex: '{NH4^+} und {CH4} haben vier Bindungen und kein freies Paar. Deshalb können sie kein Proton aufnehmen. Das {H3O^+}-Ion hat zwar noch ein freies Paar, nimmt aber wegen seiner positiven Ladung praktisch kein weiteres Proton auf.' },
      { k: 'task', t: 'cls', q: 'Schritt 3: Zusammenführen. Was kann das Teilchen sein?', cats: ['nur Säure', 'nur Base', 'beides möglich', 'weder noch'],
        items: [['{NH4^+}: saures H ja, freies Paar nein', 0], ['{CH4}: saures H nein, freies Paar nein', 3], ['{H2O}: saures H ja, freies Paar ja', 2], ['{Na^+}: saures H nein, freies Paar nein', 3], ['{NH3}: saures H ja, freies Paar ja', 2]],
        ex: '{H2O} und {NH3} haben beides. Was sie tun, entscheidet der <b>Partner</b>: Gegenüber {HCl} nimmt {H2O} ein Proton auf, gegenüber {NH3} gibt es eines ab. Die Voraussetzung ist nötig, aber der Partner entscheidet.' },
      { k: 'task', t: 'gap', q: 'Schritt 4: Ergänze den Eintrag.',
        text: 'Eine <b>Säure</b> ist ein Protonen[donator|akzeptor]. Voraussetzung: Das Teilchen hat ein [saures H-Atom|freies Elektronenpaar|Neutron], also ein H-Atom in einer [polaren|unpolaren|ionischen] Bindung (zum Beispiel H–O, H–N oder H–Cl). Eine <b>Base</b> ist ein Protonen[akzeptor|donator]. Voraussetzung: Das Teilchen hat ein [freies Elektronenpaar|saures H-Atom|positives Ion], das die neue Bindung zum Proton bildet.',
        ex: 'Genau das schreibst du jetzt in GoodNotes (oder deine Notizen-App).' },
      { k: 'info', h: '📝 Eintrag: Voraussetzungen für Säure und Base', merk: true, html: `<p class="note">Schreibe das in <b>GoodNotes</b> (oder deine Notizen-App auf dem iPad) ab, bevor du weitermachst. Zeichne dazu je ein Beispiel mit dem Stift. Tipp: „Merkkarte sichern“ unten erzeugt ein PDF, das du in GoodNotes öffnen kannst.</p>
        <div class="merk"><b>Säure = Protonendonator</b><br>Voraussetzung: Das Teilchen besitzt ein <b>saures H-Atom</b>, also ein H-Atom in einer <b>polaren Bindung</b> (H an O, N oder Cl; ΔEN ≥ 0,5).<br>Beispiele: {HCl}, {H3O^+}, {NH4^+}, {H2O}, {CH3COOH} (nur das H an O).</div>
        <div class="merk"><b>Base = Protonenakzeptor</b><br>Voraussetzung: Das Teilchen besitzt ein <b>freies Elektronenpaar</b> (gezeichnet als Strich am Atom). Es bildet die neue Bindung zum Proton, denn das Proton bringt keine Elektronen mit.<br>Beispiele: {H2O}, {NH3}, {OH^-}.</div>
        <div class="merk"><b>Beachte:</b> Ohne saures H (zum Beispiel {Na^+}, {Cl^-}, {CH4}) keine Säure. Ohne freies Paar (zum Beispiel {NH4^+}, {CH4}) keine Base. Hat ein Teilchen beides (zum Beispiel {H2O}), entscheidet der <b>Partner</b>.<br>Schema: {HA} + |B → {A^-} + {HB^+}</div>` },
    ],
  },
  {
    id: 'faehre', stufe: 'Pflicht', nr: 2, ds: 1, icon: '⛴️', titel: 'Protonen-Fähre', kurz: 'Virtuelles Labor: Wer gibt ab, wer nimmt auf?', min: 15,
    ziel: 'Du bestimmst bei Reaktionen den Protonendonator (Säure) und den Protonenakzeptor (Base).',
    steps: [
      { k: 'info', h: 'Säure und Base nach Brønsted', html: `${ILL.hclWasser}
        <div class="merk"><b>Merke:</b> Eine <b>Säure</b> ist ein Teilchen, das ein Proton abgeben kann: <b>Protonendonator</b>. Eine <b>Base</b> ist ein Teilchen, das ein Proton aufnehmen kann: <b>Protonenakzeptor</b>. Dazu braucht sie ein freies Elektronenpaar (im Bild ein Strich am Atom).</div>
        <p class="note">Die Idee stammt vom dänischen Chemiker Johannes Brønsted (1923).</p>` },
      { k: 'lab', lab: 'faehre', h: '🔬 Protonen-Fähre', auftrag: 'Löse <b>mindestens 4 der 6 Reaktionen</b>: Klicke das H-Atom, das als Proton wandert. Lies danach, wer Säure und wer Base war.' },
      { k: 'task', t: 'cls', q: 'Säure (Protonendonator) oder Base (Protonenakzeptor)? Ordne das fett gedruckte Teilchen zu.', cats: ['Säure', 'Base'],
        items: [['{HCl} + {H2O}: <b>{HCl}</b>', 0], ['{NH3} + {H2O}: <b>{NH3}</b>', 1], ['{H3O^+} + {OH^-}: <b>{H3O^+}</b>', 0], ['{H3O^+} + {OH^-}: <b>{OH^-}</b>', 1], ['{HCl} + {NH3}: <b>{NH3}</b>', 1], ['{NH4^+} + {OH^-}: <b>{NH4^+}</b>', 0]],
        ex: '{NH3}, {OH^-} und {H2O} haben freie Elektronenpaare und nehmen Protonen auf. {HCl}, {H3O^+} und {NH4^+} haben H-Atome, die sie abgeben.' },
      { k: 'task', t: 'mc', q: 'Bei {HCl} + {H2O} entsteht ein {Cl^-}-Ion. Warum ist es negativ geladen?',
        opts: ['Das Proton ist ohne sein Elektron gegangen, das Elektron ist beim Chlor geblieben.', 'Das Chlor hat ein Elektron vom Wasser bekommen.', 'Das Chlor hat ein Proton aufgenommen.', 'Weil Salzsäure sauer ist.'], a: 0,
        fb: { 1: 'Das Elektron stammt aus der Bindung H–Cl und bleibt beim Chlor.', 2: 'Dann wäre es positiv. Das Chlor hat ein Proton abgegeben.', 3: 'Die Ladung kommt von den Teilchen, nicht vom Geschmack oder pH-Wert.' },
        ex: 'Das Bindungselektronenpaar H–Cl bleibt beim Chlor. Das Proton (+) geht weg, also bleibt eine Ladung (−) übrig.' },
    ],
  },
  {
    id: 'wasser', stufe: 'Pflicht', nr: 3, ds: 1, icon: '💧', titel: 'Wasser, der Allrounder', kurz: 'Mal Base, mal Säure', min: 10,
    ziel: 'Du erklärst, warum das Wasser-Molekül je nach Partner Säure oder Base sein kann.',
    steps: [
      { k: 'info', h: 'Zwei Reaktionen, ein Wasser-Molekül', html: `${ILL.hclWasser}${ILL.nh3Wasser}<p>Vergleiche beide Bilder: Beim {HCl} <b>nimmt</b> das Wasser ein Proton auf, beim {NH3} <b>gibt</b> es eines ab.</p>` },
      { k: 'task', t: 'cls', q: 'Welche Rolle spielt das Wasser-Molekül?', cats: ['Base (nimmt Proton auf)', 'Säure (gibt Proton ab)'],
        items: [['{HCl} + {H2O} → {Cl^-} + {H3O^+}', 0], ['{NH3} + {H2O} ⇌ {NH4^+} + {OH^-}', 1], ['{CH3COOH} + {H2O} ⇌ {CH3COO^-} + {H3O^+}', 0]],
        ex: 'Das Wasser-Molekül kann je nach Partner beides sein: Fachwort <b>Ampholyt</b> (Ausblick Oberstufe).' },
      { k: 'task', t: 'mc', q: 'Warum färbt eine {NH3}-Lösung ({NH3} in Wasser) den Universalindikator blau (Zeichen für eine alkalische Lösung)?',
        opts: ['Es entstehen {OH^-}-Ionen, weil das Wasser ein Proton an {NH3} abgibt.', 'Weil {NH3} selbst {OH^-}-Ionen enthält.', 'Weil {NH3} ein Proton abgibt.', 'Weil Wasser ein Metall enthält.'], a: 0,
        fb: { 1: '{NH3}-Moleküle enthalten keine {OH^-}-Ionen. Sie entstehen erst bei der Reaktion mit Wasser.', 2: '{NH3} nimmt Protonen auf (Base), es gibt sie nicht ab.', 3: 'Wasser enthält kein Metall.' },
        ex: 'Alkalisch heißt: viele {OH^-}-Ionen. Sie entstehen, wenn Wasser ein Proton an {NH3} abgibt: {NH3} + {H2O} ⇌ {NH4^+} + {OH^-}.' },
      { k: 'info', h: '📌 Merkkarte Doppelstunde 1', merk: true, html: `<ul class="rules"><li>Ein H⁺-Ion ist ein <b>Proton</b>. In Wasser lagert es sich an Wasser an: {H3O^+}.</li>
        <li><b>Säure</b> = Protonendonator. <b>Base</b> = Protonenakzeptor (freies Elektronenpaar).</li>
        <li>Bei der Übertragung bleibt die <b>Ladung insgesamt gleich</b>: Der Donator wird um eine Ladung negativer, der Akzeptor um eine positiver.</li>
        <li>Das Wasser-Molekül kann Base ({HCl} + {H2O}) oder Säure ({NH3} + {H2O}) sein.</li></ul>` },
    ],
  },

  // ================================ Doppelstunde 2 ================================
  {
    id: 'paare', stufe: 'Zusatz', nr: 4, ds: 2, bonus: true, icon: '🧩', titel: 'Säure-Base-Paare', kurz: 'Vertiefung: Was bleibt nach der Abgabe übrig?', min: 8,
    ziel: 'Du ordnest jeder Säure die Base zu, die nach der Protonenabgabe übrig bleibt (Vertiefung, nicht Pflicht in Kl. 10).',
    steps: [
      { k: 'info', h: 'Ein Paar gehört zusammen', html: `<p>Gibt eine Säure ihr Proton ab, bleibt ein Teilchen übrig, das ein Proton wieder aufnehmen kann: die <b>zugehörige Base</b>. Beide zusammen sind ein <b>Säure-Base-Paar</b>.</p>
        <div class="merk">{HCl} → {Cl^-} + {H^+}: Das Paar heißt {HCl} / {Cl^-}. Das Paar unterscheidet sich immer um <b>ein Proton</b>.</div><p class="note">Fachwort „korrespondierendes Paar“: Ausblick auf die Oberstufe.</p>` },
      { k: 'task', t: 'match', q: 'Ordne jeder Säure die zugehörige Base zu.',
        pairs: [['{HCl}', '{Cl^-}'], ['{H3O^+}', '{H2O}'], ['{NH4^+}', '{NH3}'], ['{H2O}', '{OH^-}'], ['{CH3COOH}', '{CH3COO^-}']],
        ex: 'Immer ein Proton Unterschied: Säure = Base + {H^+}.' },
      { k: 'task', t: 'pick', q: 'Bei {HCl} + {H2O} → {Cl^-} + {H3O^+} gibt es zwei Paare. Ergänze die Teilchen.',
        items: [{ l: 'Paar 1: {HCl} und …', o: ['{Cl^-}', '{H3O^+}', '{OH^-}'], a: 0 }, { l: 'Paar 2: {H3O^+} und …', o: ['{H2O}', '{Cl^-}', '{OH^-}'], a: 0 }],
        ex: 'Jede Säure-Base-Reaktion hat zwei Paare: Das Proton wandert von einer Säure zu einer Base.' },
    ],
  },
  {
    id: 'neutral', stufe: 'Zusatz', nr: 5, ds: 2, icon: '⚖️', titel: 'Neutralisation neu gedacht', kurz: 'Protonenübertragung statt „Säure + Lauge“', min: 12,
    ziel: 'Du erklärst die Neutralisation als Übertragung eines Protons von {H3O^+} auf {OH^-} und benennst die Zuschauer-Ionen.',
    steps: [
      { k: 'info', h: 'Was passiert wirklich?', html: `<p>Salzsäure enthält {H3O^+} und {Cl^-}. Natronlauge enthält {Na^+} und {OH^-}. Beim Zusammengießen gilt:</p>
        <div class="merk">{H3O^+} + {Cl^-} + {Na^+} + {OH^-} → 2 {H2O} + {Na^+} + {Cl^-}</div>${ILL.neutral}
        <p>Nur {H3O^+} und {OH^-} reagieren. {Na^+} und {Cl^-} bleiben unverändert und bilden beim Eindampfen das <b>Salz</b> (Kochsalz).</p>` },
      { k: 'task', t: 'gap', q: 'Erkläre die Neutralisation. Wähle die passenden Wörter.',
        text: 'Das [{H3O^+}|{OH^-}|{Na^+}]-Ion gibt ein Proton ab (Säure). Das [{OH^-}|{Cl^-}|{H3O^+}]-Ion nimmt es auf (Base). Es entstehen zwei [Wasser-Moleküle|Salz-Moleküle|Wasserstoff-Atome]. Die Ionen [{Na^+} und {Cl^-}|{H3O^+} und {OH^-}|{H2O} und {H3O^+}] bleiben unverändert.',
        ex: 'Die eigentliche Reaktion ist nur: {H3O^+} + {OH^-} → 2 {H2O}.' },
      { k: 'task', t: 'mc', q: '„{NaOH} ist die Base, denn {NaOH} nimmt ein Proton auf.“ Wie beurteilst du das?',
        opts: ['Nicht genau: Natriumhydroxid besteht aus {Na^+} und {OH^-}. Erst das {OH^-}-Ion nimmt das Proton auf.', 'Richtig, {NaOH} nimmt das Proton auf.', 'Falsch, denn {NaOH} gibt das Proton ab.', 'Falsch, {NaOH} reagiert gar nicht.'], a: 0,
        fb: { 1: 'Im Feststoff und in Lösung liegen Ionen vor. Das Natrium-Ion ({Na^+}) kann kein Proton aufnehmen.', 2: '{NaOH} enthält kein H, das als Proton abgegeben wird. Das {OH^-}-Ion nimmt Protonen auf.', 3: 'Natronlauge neutralisiert Säuren gut.' },
        ex: 'Genau genommen ist das <b>Hydroxid-Ion</b> {OH^-} die Base. {Na^+} schaut nur zu.' },
      { k: 'task', t: 'pick', q: 'Ammoniak-Lösung neutralisiert Salzsäure auch, ganz ohne {OH^-} in der Formel. Wähle die Produkte von {NH3} + {H3O^+} →',
        items: [{ l: 'Das {NH3}-Molekül wird zu', o: ['{NH4^+}', '{NH2^-}', '{N2}'], a: 0 }, { l: 'Das {H3O^+}-Ion wird zu', o: ['{H2O}', '{OH^-}', '{H2}'], a: 0 }],
        ex: '{NH3} nimmt das Proton auf: {NH3} + {H3O^+} → {NH4^+} + {H2O}. Neutralisation ist also immer: Ein Proton wandert von einer Säure zu einer Base.' },
      { k: 'task', t: 'order', q: 'Bringe die Erklärung in die richtige Reihenfolge.', items: ['Salzsäure enthält {H3O^+} und {Cl^-}, Natronlauge enthält {Na^+} und {OH^-}.', 'Beim Mischen wandert ein Proton von {H3O^+} zu {OH^-}.', 'Es entstehen zwei {H2O}-Moleküle: Die sauren und alkalischen Ionen sind verbraucht.', '{Na^+} und {Cl^-} bleiben übrig und bilden beim Eindampfen Kochsalz.'] },
    ],
  },
  {
    id: 'verduennen', stufe: 'Zusatz', nr: 6, ds: 2, icon: '🧪', titel: 'Verdünnen ≠ Neutralisieren', kurz: 'Virtuelles Labor: Wasser oder Lauge zugeben', min: 15,
    ziel: 'Du unterscheidest Verdünnen (Teilchenzahl bleibt, Volumen wächst) von Neutralisieren (H₃O⁺-Ionen werden verbraucht).',
    steps: [
      { k: 'info', h: 'Zwei Wege, den pH-Wert zu ändern', html: `<p>Du kennst aus der Verdünnungsreihe: Pro Verzehnfachung des Volumens steigt der pH-Wert um <b>1</b>. Aber was passiert dabei mit den {H3O^+}-Ionen? Und was unterscheidet das von der Zugabe von Lauge?</p>
        <p class="mission">🎯 Im Labor liegen 100 mL Salzsäure vor (pH 1, 10 Teilchenpaare als Modell). Probiere beide Wege aus.</p>` },
      { k: 'lab', lab: 'vn', h: '🔬 Verdünnen oder neutralisieren?', auftrag: 'Löse <b>4 Laborziele</b>: ① mehr als 2-mal verdünnen ② nur mit Wasser pH 6 erreichen ③ mit Lauge genau pH 7 erreichen ④ zu viel Lauge zugeben (alkalisch).' },
      { k: 'task', t: 'cls', q: 'Verdünnen mit Wasser oder Neutralisieren mit Lauge?', cats: ['Verdünnen', 'Neutralisieren'],
        items: [['Die Zahl der {H3O^+}-Ionen bleibt gleich.', 0], ['{H3O^+}-Ionen werden verbraucht.', 1], ['Der pH-Wert steigt langsam und erreicht 7 nie.', 0], ['Der pH-Wert springt kurz vor pH 7 stark.', 1], ['Es entsteht Wasser aus {H3O^+} und {OH^-}.', 1], ['Das Volumen wird größer, die Ionen verteilen sich.', 0]],
        ex: 'Verdünnen verteilt die gleichen Teilchen auf mehr Wasser. Neutralisieren <b>verbraucht</b> {H3O^+}.' },
      { k: 'task', t: 'mc', q: 'Du verdünnst Salzsäure mit pH 3 auf das 1000-fache Volumen. Welchen pH-Wert erhältst du ungefähr?',
        opts: ['6', '3', '0', '9'], a: 0,
        fb: { 1: 'Verdünnen verändert den pH-Wert, aber nur langsam: pro Faktor 10 um 1.', 2: 'Beim Verdünnen wird die Lösung weniger sauer, der pH steigt.', 3: 'Mit Wasser kommst du nie in den alkalischen Bereich.' },
        ex: '1000 = 10 · 10 · 10, also dreimal +1: pH 6.' },
      { k: 'task', t: 'mc', q: 'Warum erreicht man durch Verdünnen von Salzsäure mit Wasser nie pH 7?',
        opts: ['Es kommen keine {OH^-}-Ionen dazu, die {H3O^+} verbrauchen. Es wird nur weniger konzentriert.', 'Weil Wasser selbst sauer ist.', 'Weil man dafür zu viel Wasser braucht.', 'Weil {Cl^-}-Ionen sauer sind.'], a: 0,
        fb: { 1: 'Reines Wasser ist neutral. Aber es kann keine {H3O^+}-Ionen verbrauchen.', 2: 'Selbst mit sehr viel Wasser bleibt der pH-Wert knapp unter 7.', 3: '{Cl^-}-Ionen sind weder sauer noch alkalisch.' },
        ex: 'Zum Neutralisieren braucht man eine <b>Base</b>, die Protonen aufnimmt. Wasser verdünnt nur.' },
    ],
  },

];

// Freischaltung: Station -> benötigt (alle). Bonus-Stationen sperren nichts.
STATIONEN.forEach((s, i) => { s.nr = i; });
export const FREI = { fall: [], proton: ['fall'], voraus: ['proton'], faehre: ['voraus'], wasser: ['faehre'], paare: ['wasser'], neutral: ['wasser'], verduennen: ['neutral'] };

export const LEVEL = [
  [0, 'Laborpraktikant:in', '🥼'], [120, 'Protonen-Pendler:in', '⛴️'], [300, 'Donator-Detektiv:in', '🔎'],
  [520, 'Neutralisations-Profi', '⚖️'], [800, 'Säure-Base-Agent:in', '🕶️'], [1150, 'Meister:in der Protonenfähre', '🏆'],
];

// ---------------------------------------------------------------------
//  Fragenpool für Duell, Labor-Team-Pausen und Klassen-Boss (erste Option = richtig)
// ---------------------------------------------------------------------
export const FRAGEN = [
  ['Was ist ein {H^+}-Ion?', ['ein Proton', 'ein Elektron', 'ein Neutron', 'ein {H2}-Molekül']],
  ['Was ist eine Säure nach Brønsted?', ['ein Protonendonator', 'ein Protonenakzeptor', 'ein Elektronendonator', 'ein Stoff mit saurem Geschmack']],
  ['Was ist eine Base nach Brønsted?', ['ein Protonenakzeptor', 'ein Protonendonator', 'ein Elektronenakzeptor', 'ein Stoff, der Laugen bildet']],
  ['Wer ist bei {HCl} + {H2O} der Protonendonator?', ['{HCl}', '{H2O}', '{Cl^-}', '{H3O^+}']],
  ['Wer ist bei {NH3} + {H2O} der Protonenakzeptor?', ['{NH3}', '{H2O}', '{OH^-}', '{NH4^+}']],
  ['Was entsteht, wenn {HCl} Wasser ein Proton überträgt?', ['{Cl^-} und {H3O^+}', '{H2} und {Cl2}', '{OH^-} und {H2}', '{Cl^-} und {OH^-}']],
  ['Wie heißt das Teilchen {H3O^+}?', ['Oxonium-Ion', 'Hydroxid-Ion', 'Ammonium-Ion', 'Chlorid-Ion']],
  ['Wie heißt das Teilchen {OH^-}?', ['Hydroxid-Ion', 'Oxonium-Ion', 'Ammonium-Ion', 'Wasserstoff-Ion']],
  ['Wie heißt das Teilchen {NH4^+}?', ['Ammonium-Ion', 'Oxonium-Ion', 'Nitrat-Ion', 'Amid-Ion']],
  ['Was brauchen Teilchen, damit sie ein Proton aufnehmen können?', ['ein freies Elektronenpaar', 'ein zusätzliches Neutron', 'eine positive Ladung', 'ein Metall-Atom']],
  ['Was bleibt übrig, wenn {HCl} sein Proton abgegeben hat?', ['{Cl^-}', '{Cl2}', '{Cl^+}', '{H^-}']],
  ['Wie ändert sich die Ladung eines Teilchens, das ein Proton abgibt?', ['Sie wird um eins negativer.', 'Sie wird um eins positiver.', 'Sie ändert sich nicht.', 'Sie verdoppelt sich.']],
  ['Welche Reaktion beschreibt die Neutralisation?', ['{H3O^+} + {OH^-} → 2 {H2O}', '{H2} + {O2} → {H2O}', '{Na} + {Cl} → {NaCl}', '{H2O} → {H2} + {O2}']],
  ['Welche Ionen bleiben bei {HCl} + {NaOH} unverändert?', ['{Na^+} und {Cl^-}', '{H3O^+} und {OH^-}', '{H3O^+} und {Cl^-}', '{OH^-} und {Na^+}']],
  ['Was entsteht beim Eindampfen der neutralen Lösung aus Salzsäure und Natronlauge?', ['Kochsalz', 'Wasserstoff', 'Chlor', 'Ammoniak']],
  ['Welches Teilchen ist bei {NaOH} die eigentliche Base?', ['{OH^-}', '{Na^+}', '{NaOH}', '{H2O}']],
  ['Welche Rolle hat Wasser bei {NH3} + {H2O}?', ['Es gibt ein Proton ab (Säure).', 'Es nimmt ein Proton auf (Base).', 'Es ist nur Zuschauer.', 'Es wird verbraucht, ohne zu reagieren.']],
  ['Welche Rolle hat Wasser bei {HCl} + {H2O}?', ['Es nimmt ein Proton auf (Base).', 'Es gibt ein Proton ab (Säure).', 'Es ist nur Zuschauer.', 'Es ist Katalysator.']],
  ['Was passiert mit der Zahl der {H3O^+}-Ionen beim Verdünnen mit Wasser?', ['Sie bleibt gleich.', 'Sie halbiert sich.', 'Sie verdoppelt sich.', 'Sie wird null.']],
  ['Wie ändert sich der pH-Wert, wenn man Salzsäure auf das Zehnfache verdünnt?', ['Er steigt um 1.', 'Er sinkt um 1.', 'Er steigt um 10.', 'Er bleibt gleich.']],
  ['Salzsäure pH 2 wird auf das 100-fache Volumen verdünnt: pH?', ['4', '3', '0', '12']],
  ['Kann man Salzsäure durch Verdünnen mit Wasser neutralisieren?', ['Nein, der pH nähert sich 7 nur an.', 'Ja, mit genug Wasser.', 'Ja, aber nur bei Raumtemperatur.', 'Ja, wenn man schnell rührt.']],
  ['Was verbraucht {H3O^+}-Ionen bei der Neutralisation?', ['{OH^-}-Ionen', 'Wasser-Moleküle', '{Na^+}-Ionen', '{Cl^-}-Ionen']],
  ['Was zeigt der Laugenverbrauch bis zum Indikatorumschlag?', ['die Gesamtmenge der abgebbaren Protonen', 'wie viele {H3O^+} schon frei sind', 'die Temperatur', 'die Farbe der Probe']],
  ['Was zeigt der Anfangs-pH?', ['wie viele {H3O^+}-Ionen schon frei sind', 'die Gesamtmenge der Säure', 'wie viel Lauge man braucht', 'das Volumen der Probe']],
  ['Zwei Essigproben, gleiches Volumen: A braucht 20 mL, B 10 mL Lauge. Welche hat mehr Säure?', ['A', 'B', 'gleich viel', 'nicht feststellbar']],
  ['Was muss bei einem fairen Vergleich zweier Säureproben gleich sein?', ['Probenvolumen, Lauge und Indikator-Umschlag', 'nur die Farbe', 'nur das Etikett', 'nichts']],
  ['Salzsäure und Essigsäure, je 0,1 mol/L, je 20 mL: Laugenverbrauch?', ['gleich', 'Salzsäure mehr', 'Essigsäure mehr', 'Salzsäure keiner']],
  ['Salzsäure und Essigsäure, je 0,1 mol/L: Welche hat den kleineren pH-Wert?', ['Salzsäure', 'Essigsäure', 'beide gleich', 'keine']],
  ['Warum hat Essigsäure (0,1 mol/L) einen höheren pH als Salzsäure (0,1 mol/L)?', ['Sie gibt nur wenige Protonen an Wasser ab.', 'Sie enthält weniger Teilchen.', 'Sie enthält kein Wasser.', 'Sie ist ein Salz.']],
  ['Wie berechnet man die Stoffmenge n aus c und V?', ['n = c · V', 'n = c : V', 'n = V : c', 'n = c + V']],
  ['20 mL Probe brauchen 10 mL Lauge (0,1 mol/L), Verhältnis 1:1. c(Säure) =', ['0,05 mol/L', '0,1 mol/L', '0,2 mol/L', '0,5 mol/L']],
  ['Wie viele Protonen kann ein {H3O^+}-Ion bei der Neutralisation abgeben?', ['eines', 'zwei', 'drei', 'keines']],
  ['Welches Teilchen entsteht, wenn {NH3} ein Proton aufnimmt?', ['{NH4^+}', '{NH2^-}', '{N2}', '{NH3^-}']],
  ['Was passiert bei {HCl}-Gas + {NH3}-Gas?', ['weißer Nebel aus {NH4Cl}', 'blaue Flamme', 'Knall', 'nichts']],
  ['Wer hat das Säure-Base-Konzept mit Protonen eingeführt (1923)?', ['Johannes Brønsted', 'Antoine Lavoisier', 'Dmitri Mendelejew', 'Robert Boyle']],
  ['Welche Farbe hat Phenolphthalein in alkalischer Lösung?', ['rosa bis pink', 'farblos', 'gelb', 'blau']],
  ['Welche Farbe hat Phenolphthalein in saurer Lösung?', ['farblos', 'rosa', 'gelb', 'rot']],
  ['Was ist bei {H3O^+} + {OH^-} die Base?', ['{OH^-}', '{H3O^+}', 'beide', 'keines']],
  ['Was ist bei {H3O^+} + {OH^-} die Säure?', ['{H3O^+}', '{OH^-}', 'beide', 'keines']],
  ['Die Summe der Ladungen bei einer Protonenübertragung …', ['bleibt gleich', 'steigt', 'sinkt', 'wird null']],
];
