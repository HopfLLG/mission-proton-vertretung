// Spielmodi: Blitz (allein) · Duell und Labor-Team (Gruppen) · Klassen-Boss (Schülerseite)
import { h, esc, rich, shuffle, rng, beep, confetti, toast, de } from './util.js';
import { FRAGEN } from './data.js';
import { BEGRIFFE } from './begriffe.js';
import { channel } from './online.js';

const GRUND = BEGRIFFE.filter((b) => !b.x);
const SYM = ['▲', '◆', '●', '■'];

// ---------------------------------------------------------------------
//  Fragen erzeugen (gleicher Seed -> gleiche Fragen auf allen Geräten)
// ---------------------------------------------------------------------
export function termQ(b, rnd, pool = GRUND, reverse = false) {
  const others = shuffle(pool.filter((x) => x.t !== b.t), rnd).slice(0, 3);
  if (!reverse) {
    const o = shuffle([b.t, ...others.map((x) => x.t)], rnd);
    return { q: `Welcher Fachbegriff passt?<br><span class="defq">„${esc(b.d)}“</span>`, o: o.map(esc), a: o.indexOf(b.t), term: b.t };
  }
  const o = shuffle([b.d, ...others.map((x) => x.d)], rnd);
  return { q: `Was bedeutet <b>${esc(b.t)}</b>?`, o: o.map(esc), a: o.indexOf(b.d), term: b.t, long: true };
}
export function conceptQ(f, rnd) {
  const o = shuffle(f[1], rnd);
  return { q: rich(f[0]), o: o.map(rich), a: o.indexOf(f[1][0]) };
}
export function makeQuestions(n, seed) {
  const rnd = rng(seed);
  const fr = shuffle(FRAGEN, rnd), tr = shuffle(GRUND, rnd);
  const out = [];
  for (let i = 0; i < n; i++) out.push(i % 5 === 1 || i % 5 === 3 ? termQ(tr[i % tr.length], rnd) : conceptQ(fr[i % fr.length], rnd));
  return out;
}

const needOnline = (root, ctx) => {
  root.append(h('div', { class: 'card center' }, h('h2', {}, '🔌 Nur mit Klassen-Anmeldung'),
    h('p', {}, 'Dieser Modus läuft live mit deiner Klasse. Melde dich mit dem Klassencode an.'),
    h('button', { class: 'btn primary', onclick: () => ctx.logout() }, 'Zur Anmeldung')));
};

// =====================================================================
//  BLITZ-RUNDE (allein, 60 Sekunden)
// =====================================================================
export function viewBlitz(root, ctx) {
  let alle = false;
  const start = h('div', { class: 'card center blitzstart' },
    h('div', { class: 'bigicon' }, '⚡'), h('h2', {}, 'Blitz-Runde'),
    h('p', {}, '60 Sekunden, so viele Fachbegriffe wie möglich. Ab 5 richtigen in Folge zählt jede Antwort doppelt, ab 10 dreifach!'),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', onchange: (e) => (alle = e.target.checked) }), ' mit Ausblick-Begriffen (Kl. 10)'),
    h('p', { class: 'muted' }, `Dein Rekord: ${ctx.S.prog.blitzBest || 0} Punkte`),
    h('button', { class: 'btn primary xl', onclick: () => play() }, 'Start!'));
  root.append(start);
  function play() {
    const pool = alle ? BEGRIFFE : GRUND;
    let score = 0, combo = 0, n = 0, right = 0, q, missed = new Set(), left = 60, timer;
    const rnd = rng(Date.now());
    root.innerHTML = '';
    const hud = h('div', { class: 'hud' }, h('span', { class: 'time' }, '60'), h('span', { class: 'combo' }), h('span', { class: 'score' }, '0'));
    const qel = h('div', { class: 'bq' }), opts = h('div', { class: 'bopts' });
    const bar = h('div', { class: 'tbar' }, h('i'));
    root.append(h('div', { class: 'card blitz' }, hud, bar, qel, opts));
    const t0 = Date.now();
    timer = setInterval(() => {
      left = Math.max(0, 60 - (Date.now() - t0) / 1000);
      hud.querySelector('.time').textContent = Math.ceil(left);
      bar.firstChild.style.width = (left / 60) * 100 + '%';
      if (left <= 0) { clearInterval(timer); end(); }
    }, 100);
    ctx.onLeave(() => clearInterval(timer));
    next();
    function next() {
      const b = pool[Math.floor(rnd() * pool.length)];
      q = termQ(b, rnd, pool, rnd() < .35);
      qel.innerHTML = q.q; opts.innerHTML = '';
      q.o.forEach((o, i) => opts.append(h('button', { type: 'button', class: 'bopt' + (q.long ? ' long' : ''), html: o, onclick: (e) => answer(i, e.currentTarget) })));
    }
    function answer(i, el) {
      if (left <= 0) return;
      n++;
      if (i === q.a) {
        combo++; right++; const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1; score += 10 * mult; beep('ok'); el.classList.add('ok');
      } else { combo = 0; missed.add(q.term); beep('bad'); el.classList.add('bad'); opts.children[q.a].classList.add('ok'); }
      hud.querySelector('.score').textContent = score;
      hud.querySelector('.combo').innerHTML = combo >= 5 ? `🔥 ×${combo >= 10 ? 3 : 2} <small>(${combo} in Folge)</small>` : combo ? `${combo} in Folge` : '';
      [...opts.children].forEach((b) => (b.disabled = true));
      setTimeout(next, i === q.a ? 260 : 900);
    }
    function end() {
      const best = Math.max(score, ctx.S.prog.blitzBest || 0), rec = score > (ctx.S.prog.blitzBest || 0) && score > 0;
      ctx.S.prog.blitzBest = best; ctx.save();
      const xp = Math.min(40, Math.round(score / 10));
      ctx.addXP(xp, 'blitz');
      if (rec) confetti();
      root.innerHTML = '';
      const miss = [...missed].map((t) => BEGRIFFE.find((b) => b.t === t));
      root.append(h('div', { class: 'card center' }, h('h2', {}, rec ? '🏆 Neuer Rekord!' : '⏱️ Zeit um!'),
        h('div', { class: 'bigscore' }, score), h('p', {}, `${right} von ${n} richtig · +${xp} XP`),
        miss.length ? h('div', { class: 'review' }, h('h4', {}, 'Diese Begriffe noch einmal ansehen:'), ...miss.map((b) => h('p', {}, h('b', {}, b.t + ': '), b.d))) : '',
        h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => { root.innerHTML = ''; play(); } }, 'Nochmal'), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen'))));
    }
  }
}

// =====================================================================
//  MOLEKÜL-DUELL (1 gegen 1, live)
// =====================================================================
export function viewDuelLobby(root, ctx) {
  if (!ctx.online()) return needOnline(root, ctx);
  const list = h('div', { class: 'lobbylist' });
  root.append(h('div', { class: 'card' }, h('h2', {}, '⚔️ Protonen-Duell'),
    h('p', {}, '10 Fragen, je 12 Sekunden. Ihr spielt gleichzeitig und seht live, wie weit der andere ist. Richtig = 100 Punkte + Tempo-Bonus bis 50.'),
    h('h3', {}, 'Wer ist gerade online?'), list));
  const draw = () => {
    const mem = ctx.lobby?.members().filter((m) => m.key !== ctx.me.player_id) || [];
    list.innerHTML = '';
    if (!mem.length) list.append(h('p', { class: 'muted' }, 'Gerade ist niemand aus deiner Klasse online. Sag deinem Nachbarn Bescheid!'));
    mem.sort((a, b) => a.alias.localeCompare(b.alias)).forEach((m) => list.append(h('div', { class: 'lobbyrow' },
      h('span', { class: 'av' }, (m.alias || '?')[0].toUpperCase()), h('b', {}, m.alias), h('small', {}, m.lvl || ''),
      m.status === 'frei' ? h('button', { class: 'btn primary sm', onclick: () => ctx.invite(m) }, 'Herausfordern') : h('span', { class: 'busy' }, m.status === 'duell' ? 'im Duell' : m.status === 'team' ? 'im Team' : m.status === 'boss' ? 'beim Boss' : 'beschäftigt'))));
  };
  draw();
  const iv = setInterval(draw, 3000);
  addEventListener('zmk-lobby', draw);
  ctx.onLeave(() => { clearInterval(iv); removeEventListener('zmk-lobby', draw); });
}

export function runDuel(root, ctx, { id, seed, opp }) {
  const N = 10, SEC = 12;
  const Q = makeQuestions(N, seed);
  let i = -1, total = 0, right = 0, oppI = 0, oppTotal = 0, oppFin = null, myFin = false, tmr, started = false, closed = false, qStart = 0;
  root.innerHTML = '';
  ctx.setStatus('duell');
  const top = h('div', { class: 'duelbar' },
    h('div', { class: 'side me' }, h('b', {}, ctx.me.alias), h('div', { class: 'pbar' }, h('i')), h('span', { class: 'pts' }, '0')),
    h('div', { class: 'vs' }, 'VS'),
    h('div', { class: 'side opp' }, h('b', {}, opp.alias), h('div', { class: 'pbar' }, h('i')), h('span', { class: 'pts' }, '0')));
  const stage = h('div', { class: 'duelstage' }, h('p', { class: 'center big' }, `Warte auf ${esc(opp.alias)} …`));
  root.append(h('div', { class: 'card duel' }, top, stage));
  const L = channel(`zmk-duel-${id}`, ctx.me.player_id, {
    track: () => ({ alias: ctx.me.alias }),
    presence: (st) => { if (!started && Object.keys(st).length >= 2) countdown(); if (started && !st[opp.key] && !oppFin && !closed) { oppFin = { total: oppTotal, left: true }; if (myFin) end(); } },
    msg: (m) => {
      if (m.t === 'p') { oppI = m.i + 1; oppTotal = m.total; upd(); }
      if (m.t === 'fin') { oppFin = { total: m.total }; oppTotal = m.total; oppI = N; upd(); if (myFin) end(); }
    },
  });
  const waitTO = setTimeout(() => { if (!started) { stage.innerHTML = ''; stage.append(h('p', { class: 'center' }, `${opp.alias} ist nicht ins Duell gekommen.`), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele/duell') }, 'Zurück')); cleanup(); } }, 30000);
  ctx.onLeave(cleanup);
  function cleanup() { closed = true; clearTimeout(tmr); clearTimeout(waitTO); L?.close(); ctx.setStatus('frei'); }
  function upd() {
    top.querySelector('.me .pbar i').style.width = ((i + (myFin ? 1 : 0)) / N) * 100 + '%';
    top.querySelector('.me .pts').textContent = total;
    top.querySelector('.opp .pbar i').style.width = (oppI / N) * 100 + '%';
    top.querySelector('.opp .pts').textContent = oppTotal;
  }
  function countdown() {
    started = true; clearTimeout(waitTO);
    let c = 3;
    const tick = () => { stage.innerHTML = `<div class="cd">${c || 'Los!'}</div>`; beep('tick'); if (c-- > 0) tmr = setTimeout(tick, 800); else tmr = setTimeout(next, 600); };
    tick();
  }
  function next() {
    i++;
    if (i >= N) return finish();
    const q = Q[i];
    stage.innerHTML = '';
    const bar = h('div', { class: 'tbar' }, h('i'));
    const opts = h('div', { class: 'qopts' }, ...q.o.map((o, k) => h('button', { type: 'button', class: `qopt c${k}`, html: `<span class="sym">${SYM[k]}</span> ${o}`, onclick: (e) => answer(k, e.currentTarget) })));
    stage.append(h('div', { class: 'qnum' }, `Frage ${i + 1} / ${N}`), bar, h('div', { class: 'qtext', html: q.q }), opts);
    qStart = performance.now();
    requestAnimationFrame(() => { bar.firstChild.style.transition = `width ${SEC}s linear`; bar.firstChild.style.width = '0%'; });
    tmr = setTimeout(() => answer(-1, null), SEC * 1000);
    upd();
  }
  function answer(k, el) {
    clearTimeout(tmr);
    const q = Q[i], ok = k === q.a, sec = (performance.now() - qStart) / 1000;
    const pts = ok ? 100 + Math.round(50 * Math.max(0, 1 - sec / SEC)) : 0;
    total += pts; if (ok) right++;
    beep(ok ? 'ok' : 'bad');
    const btns = [...stage.querySelectorAll('.qopt')]; btns.forEach((b) => (b.disabled = true));
    btns[q.a].classList.add('ok'); if (el && !ok) el.classList.add('bad');
    if (k === -1) stage.append(h('p', { class: 'center warn' }, '⏰ Zeit abgelaufen'));
    L?.send({ t: 'p', i, total });
    upd();
    tmr = setTimeout(next, ok ? 700 : 1500);
  }
  function finish() {
    myFin = true; upd();
    L?.send({ t: 'fin', total });
    stage.innerHTML = `<p class="center big">Fertig! Warte auf ${esc(opp.alias)} …</p>`;
    if (oppFin) end(); else tmr = setTimeout(() => { if (!oppFin) { oppFin = { total: oppTotal, left: true }; end(); } }, 45000);
  }
  function end() {
    if (closed) return;
    clearTimeout(tmr);
    const o = oppFin.total, res = oppFin.left ? 'win' : total > o ? 'win' : total < o ? 'loss' : 'draw';
    const xp = right * 5 + { win: 30, draw: 20, loss: 10 }[res];
    ctx.addXP(xp, 'duell');
    if (res === 'win') { confetti(); beep('win'); }
    stage.innerHTML = '';
    stage.append(h('div', { class: 'center' },
      h('div', { class: 'bigicon' }, res === 'win' ? '🏆' : res === 'draw' ? '🤝' : '💪'),
      h('h2', {}, res === 'win' ? (oppFin.left ? `${opp.alias} hat das Duell verlassen. Sieg!` : 'Gewonnen!') : res === 'draw' ? 'Unentschieden!' : `${opp.alias} gewinnt knapp!`),
      h('p', {}, `${total} : ${o} Punkte · ${right} von ${N} richtig · +${xp} XP`),
      h('details', { class: 'review' }, h('summary', {}, 'Alle Fragen mit Lösung'), ...Q.map((q) => h('p', { html: `${q.q}<br>✅ <b>${q.o[q.a]}</b>` }))),
      h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => ctx.go('#/spiele/duell') }, 'Neues Duell'), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen'))));
    cleanup();
  }
}

// =====================================================================
//  LABOR-TEAM-MISSION (2–4 Personen, jede Rolle sieht andere Infos)
// =====================================================================
const ROLLEN = [
  { id: 'en', name: 'Teilchen-Analyst:in', icon: '⚛️' },
  { id: 'geo', name: 'Ladungs-Detektiv:in', icon: '⚡' },
  { id: 'ww', name: 'Regel-Expert:in', icon: '📏' },
  { id: 'prog', name: 'Prognose-Profi', icon: '🔮' },
];
const REGEL = '<b>Regelkarte:</b> ① Säure = Protonendonator, Base = Protonenakzeptor. ② Der Donator wird um eine Ladung negativer, der Akzeptor um eine positiver. ③ Die Gesamtladung bleibt gleich.';
export const FAELLE = [
  { t: 'Salzsäure und Wasser', intro: 'Chlorwasserstoff ({HCl}) wird in Wasser gelöst. Die Lösung färbt Indikator rot und leitet den Strom.',
    en: { clue: 'Das {HCl}-Molekül hat ein H-Atom. Das {H2O}-Molekül hat zwei freie Elektronenpaare am O-Atom.', q: 'Welches Teilchen gibt das Proton ab?', o: ['{HCl}', '{H2O}', 'beide', 'keines'] },
    geo: { clue: 'Das Proton ist positiv. Es wandert zum Wasser-Molekül.', q: 'Welche Ladung hat das Teilchen, das aus {H2O} entsteht?', o: ['+1 ({H3O^+})', '−1 ({OH^-})', 'keine', '+2'] },
    ww: { clue: REGEL, q: 'Wie heißt {HCl} in dieser Reaktion?', o: ['Säure (Protonendonator)', 'Base (Protonenakzeptor)', 'Salz', 'Zuschauer'] },
    prog: { clue: 'Frag dein Team: Wer gibt ab, wer nimmt auf? Was bleibt vom {HCl} übrig?', q: 'Welche Teilchen sind in Salzsäure?', o: ['{H3O^+} und {Cl^-}', '{H2} und {Cl2}', '{HCl}-Moleküle und {OH^-}', '{Na^+} und {Cl^-}'] } },
  { t: 'Ammoniak im Wasser', intro: 'Eine {NH3}-Lösung färbt Universalindikator blau (alkalisch). Dabei enthält {NH3} gar kein {OH^-}.',
    en: { clue: 'Das {NH3}-Molekül hat ein freies Elektronenpaar am N-Atom. Das Wasser-Molekül hat H-Atome.', q: 'Welches Teilchen nimmt das Proton auf?', o: ['{NH3}', '{H2O}', 'beide', 'keines'] },
    geo: { clue: '{NH3} nimmt ein Proton (+) auf. {H2O} gibt eines ab.', q: 'Welche Teilchen entstehen?', o: ['{NH4^+} und {OH^-}', '{NH2^-} und {H3O^+}', '{N2} und {H2}', '{NH4^-} und {OH^+}'] },
    ww: { clue: REGEL, q: 'Welche Rolle hat Wasser in dieser Reaktion?', o: ['Säure (gibt ein Proton ab)', 'Base (nimmt ein Proton auf)', 'Zuschauer', 'Salz'] },
    prog: { clue: 'Alkalisch heißt: Es sind viele {OH^-}-Ionen vorhanden.', q: 'Warum ist die {NH3}-Lösung alkalisch?', o: ['Wasser gibt ein Proton ab, dabei entsteht {OH^-}.', '{NH3} enthält {OH^-}.', '{NH3} gibt ein Proton ab.', 'Weil {NH3} ein Metall enthält.'] } },
  { t: 'Neutralisation', intro: 'Salzsäure und Natronlauge werden gemischt. Die Lösung wird neutral und enthält danach gelöstes Kochsalz.',
    en: { clue: 'Salzsäure: {H3O^+} und {Cl^-}. Natronlauge: {Na^+} und {OH^-}.', q: 'Welche beiden Teilchen reagieren miteinander?', o: ['{H3O^+} und {OH^-}', '{Na^+} und {Cl^-}', '{H3O^+} und {Cl^-}', '{Na^+} und {OH^-}'] },
    geo: { clue: 'Bei der Reaktion verändern sich nur zwei der vier Ionenarten.', q: 'Welche Ionen bleiben unverändert?', o: ['{Na^+} und {Cl^-}', '{H3O^+} und {OH^-}', '{H3O^+} und {Na^+}', 'keine'] },
    ww: { clue: REGEL, q: 'Wer ist hier Donator, wer Akzeptor?', o: ['{H3O^+} gibt ab, {OH^-} nimmt auf', '{OH^-} gibt ab, {H3O^+} nimmt auf', '{Na^+} gibt ab, {Cl^-} nimmt auf', 'beide geben ab'] },
    prog: { clue: 'Frag dein Team, was aus {H3O^+} und {OH^-} wird.', q: 'Was entsteht?', o: ['2 {H2O}', '{H2} und {O2}', '{NaOH} und {HCl}', '{H3O^+} und {OH^-} mehr'] } },
  { t: 'Verdünnen oder neutralisieren?', intro: 'Salzsäure mit pH 2 wird auf das 100-fache Volumen verdünnt. Wird sie dadurch neutral?',
    en: { clue: 'Beim Verdünnen kommt nur Wasser dazu. Keine Base, kein {OH^-}.', q: 'Wie ändert sich die Zahl der {H3O^+}-Ionen?', o: ['Sie bleibt gleich.', 'Sie sinkt auf 1/100.', 'Sie steigt.', 'Sie wird null.'] },
    geo: { clue: 'Das Volumen wird 100-mal so groß, die Zahl der Ionen bleibt.', q: 'Wie ändert sich die Konzentration an {H3O^+}?', o: ['sie sinkt auf 1/100', 'sie bleibt gleich', 'sie steigt auf das 100-fache', 'sie wird null'] },
    ww: { clue: 'Regel: Pro Verzehnfachung des Volumens steigt der pH-Wert um 1.', q: 'Welcher pH-Wert ergibt sich?', o: ['4', '3', '7', '0'] },
    prog: { clue: 'Zum Verbrauchen der {H3O^+}-Ionen braucht man eine Base.', q: 'Wird die Lösung neutral (pH 7)?', o: ['Nein, der pH-Wert bleibt deutlich unter 7.', 'Ja, sofort.', 'Ja, nach einer Stunde.', 'Sie wird alkalisch.'] } },
  { t: 'Das Essig-Rätsel', intro: 'Zwei Essigproben A und B (je 20 mL) werden mit Natronlauge (0,1 mol/L) bis zum ersten bleibenden Rosa von Phenolphthalein titriert.',
    en: { clue: 'Messung: A braucht 20 mL Lauge, B braucht 10 mL.', q: 'Welche Probe enthält mehr Säure?', o: ['A', 'B', 'gleich viel', 'nicht feststellbar'] },
    geo: { clue: 'Anfangs-pH: A 2,88 · B 3,03. Der Unterschied ist klein.', q: 'Was sagt der Anfangs-pH hier aus?', o: ['wie viele {H3O^+} schon frei sind, nicht die Gesamtmenge', 'wie viel Lauge man braucht', 'die Gesamtmenge der Säure', 'nichts'] },
    ww: { clue: 'Für einen fairen Vergleich darf sich nur die Probe unterscheiden.', q: 'Was muss gleich sein?', o: ['Probenvolumen, Lauge, Umschlagpunkt', 'nur die Probenfarbe', 'nur die Flaschenform', 'nichts'] },
    prog: { clue: 'Frag dein Team: Welche Probe braucht mehr Lauge, und wie viel mehr?', q: 'Wie viel Säure enthält B im Vergleich zu A?', o: ['halb so viel', 'doppelt so viel', 'gleich viel', 'viermal so viel'] } },
];

export function viewTeam(root, ctx) {
  if (!ctx.online()) return needOnline(root, ctx);
  const codeIn = h('input', { class: 'codein', maxlength: 4, placeholder: 'Code', autocapitalize: 'characters', 'aria-label': 'Team-Code' });
  root.append(h('div', { class: 'card' }, h('h2', {}, '🧑‍🔬 Labor-Team-Mission'),
    h('p', {}, 'Für 2 bis 4 Leute, die zusammensitzen. Jede Person bekommt eine Rolle mit <b>eigenen Infos</b>, die die anderen nicht sehen. Nur wenn ihr redet und eure Infos zusammenlegt, löst ihr alle 5 Fälle!'.replace(/<\/?b>/g, '')),
    h('div', { class: 'rollen' }, ...ROLLEN.map((r) => h('div', { class: 'rolle' }, h('span', {}, r.icon), r.name))),
    h('div', { class: 'teamstart' },
      h('button', { class: 'btn primary', onclick: () => room(makeCode(), true) }, '➕ Team gründen'),
      h('div', { class: 'joinbox' }, codeIn, h('button', { class: 'btn', onclick: () => { const c = codeIn.value.trim().toUpperCase(); if (c.length === 4) room(c, false); else toast('Der Team-Code hat 4 Zeichen.', 'warn'); } }, 'Beitreten')))));
  function makeCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); }

  function room(code, host) {
    root.innerHTML = '';
    ctx.setStatus('team');
    let started = false, plan = null, ci = -1, answers = {}, score = 0, mine = 0, revealShown = false, closed = false;
    const box = h('div', { class: 'card team' });
    root.append(box);
    const joinedAt = Date.now();
    const L = channel(`zmk-team-${ctx.me.class_id}-${code}`, ctx.me.player_id, {
      track: () => ({ alias: ctx.me.alias, at: joinedAt, host }),
      presence: () => { if (!started) lobby(); else checkAll(); },
      msg: (m) => {
        if (m.t === 'start' && !started) { plan = m; started = true; nextCase(0); }
        if (m.t === 'ans' && started) { answers[`${m.c}-${m.r}`] = m; checkAll(); }
        if (m.t === 'next' && started && m.c > ci) nextCase(m.c);
        if (m.t === 'sync?' && host && started) L.send({ ...plan, t: 'start' });
      },
    });
    ctx.onLeave(() => { closed = true; L?.close(); ctx.setStatus('frei'); });
    L?.ready.then(() => { if (!host) L.send({ t: 'sync?' }); }).catch(() => { box.innerHTML = '<p>⚠️ Live-Verbindung fehlgeschlagen.</p>'; });
    const members = () => L.members().sort((a, b) => a.at - b.at);
    function lobby() {
      if (closed) return;
      const mem = members();
      box.innerHTML = '';
      box.append(h('h2', {}, `Team ${code}`), h('p', {}, host ? 'Sag deinem Team diesen Code:' : 'Warte, bis die Teamleitung startet.'),
        h('div', { class: 'bigcode' }, code),
        h('div', { class: 'lobbylist' }, ...mem.map((m) => h('div', { class: 'lobbyrow' }, h('span', { class: 'av' }, m.alias[0].toUpperCase()), h('b', {}, m.alias), m.host ? h('small', {}, 'Teamleitung') : ''))),
        host ? h('button', { class: 'btn primary xl', disabled: mem.length < 2 || mem.length > 4, onclick: start }, mem.length < 2 ? 'Mindestens 2 Personen' : mem.length > 4 ? 'Höchstens 4 Personen' : `Mission starten (${mem.length} Personen)`) : '');
    }
    function start() {
      const mem = members();
      const roles = {};
      const dist = { 2: [['en', 'ww'], ['geo', 'prog']], 3: [['en', 'prog'], ['geo'], ['ww']], 4: [['en'], ['geo'], ['ww'], ['prog']] }[mem.length];
      mem.forEach((m, k) => (roles[m.key] = dist[k]));
      plan = { t: 'start', roles, names: Object.fromEntries(mem.map((m) => [m.key, m.alias])), order: shuffle(FAELLE.map((_, k) => k)) };
      L.send(plan); started = true; nextCase(0);
    }
    const myRoles = () => plan.roles[ctx.me.player_id] || [];
    const owner = (r) => Object.keys(plan.roles).find((k) => plan.roles[k].includes(r));
    function nextCase(c) {
      ci = c; revealShown = false;
      if (ci >= FAELLE.length) return finale();
      const F = FAELLE[plan.order[ci]];
      box.innerHTML = '';
      box.append(h('div', { class: 'qnum' }, `Fall ${ci + 1} von ${FAELLE.length} · Teampunkte: ${score}`), h('h2', { html: rich(F.t) }), h('p', { class: 'lead', html: rich(F.intro) }));
      const my = h('div', { class: 'myroles' });
      box.append(my, h('div', { class: 'teamwait', 'aria-live': 'polite' }));
      myRoles().forEach((r) => my.append(roleCard(F, r)));
      checkAll();
    }
    function roleCard(F, r, adopted) {
      const R = ROLLEN.find((x) => x.id === r), D = F[r];
      const rnd = rng(plan.order[ci] * 31 + r.length * 7);
      const o = shuffle(D.o.map((_, k) => k), rnd);
      const done = answers[`${ci}-${r}`];
      const card = h('div', { class: 'rolecard' + (adopted ? ' adopted' : '') }, h('div', { class: 'rhead' }, h('span', {}, R.icon), h('b', {}, R.name), adopted ? h('small', {}, '(übernommen)') : ''),
        h('div', { class: 'clue', html: '🔒 Nur du siehst: ' + rich(D.clue) }), h('p', { class: 'q', html: rich(D.q) }));
      const opts = h('div', { class: 'opts' }, ...o.map((k) => h('button', { type: 'button', class: 'opt', html: rich(D.o[k]), disabled: !!done, onclick: () => {
        const ok = k === 0; if (ok) mine++;
        const m = { t: 'ans', c: ci, r, ok, by: ctx.me.alias, pick: D.o[k] };
        answers[`${ci}-${r}`] = m; L.send(m); beep('tick');
        opts.querySelectorAll('button').forEach((b) => (b.disabled = true));
        opts.append(h('p', { class: 'muted' }, '📨 Antwort ans Team geschickt. Auflösung, wenn alle geantwortet haben.'));
        checkAll();
      } })));
      card.append(opts);
      return card;
    }
    function checkAll() {
      if (!started || ci < 0 || ci >= FAELLE.length || closed) return;
      const F = FAELLE[plan.order[ci]];
      const open = ROLLEN.filter((r) => !answers[`${ci}-${r.id}`]);
      const wait = box.querySelector('.teamwait');
      if (!wait) return;
      if (open.length) {
        const present = new Set(L.members().map((m) => m.key));
        wait.innerHTML = '';
        wait.append(h('p', {}, '⏳ Noch offen: ', ...open.map((r) => h('span', { class: 'pill' }, `${r.icon} ${plan.names[owner(r.id)] || '?'}`))));
        open.filter((r) => !present.has(owner(r.id)) && !myRoles().includes(r.id) && !box.querySelector(`.adopt-${r.id}`)).forEach((r) => {
          wait.append(h('button', { class: `btn sm adopt-${r.id}`, onclick: (e) => { e.currentTarget.remove(); box.querySelector('.myroles').append(roleCard(F, r.id, true)); } }, `${r.icon} ${r.name} übernehmen (Person ist weg)`));
        });
        return;
      }
      if (revealShown) return;
      revealShown = true;
      const pts = ROLLEN.filter((r) => answers[`${ci}-${r.id}`].ok).length;
      score += pts;
      beep(pts === 4 ? 'win' : 'ok');
      box.querySelector('.myroles').remove();
      wait.innerHTML = '';
      wait.append(h('div', { class: 'reveal' }, h('h3', {}, pts === 4 ? '🌟 Alles gelöst!' : `${pts} von 4 richtig`),
        ...ROLLEN.map((r) => { const a = answers[`${ci}-${r.id}`], D = F[r.id]; return h('div', { class: 'revrow ' + (a.ok ? 'ok' : 'bad') }, h('span', {}, r.icon), h('div', { html: `${rich(D.q)}<br>${a.ok ? '✅' : '❌'} ${esc(a.by)}: ${rich(a.pick)}${a.ok ? '' : `<br>Richtig: <b>${rich(D.o[0])}</b>`}` })); }),
        host ? h('button', { class: 'btn primary', onclick: () => { L.send({ t: 'next', c: ci + 1 }); nextCase(ci + 1); } }, ci + 1 < FAELLE.length ? 'Nächster Fall ➜' : 'Zum Ergebnis') : h('p', { class: 'muted' }, 'Die Teamleitung klickt weiter.')));
    }
    function finale() {
      const max = FAELLE.length * 4, xp = score * 3 + mine * 4;
      ctx.addXP(xp, 'team');
      if (score >= max * .75) { confetti(); beep('win'); }
      box.innerHTML = '';
      box.append(h('div', { class: 'center' }, h('div', { class: 'bigicon' }, score >= max * .75 ? '🏆' : '🧪'), h('h2', {}, 'Mission beendet!'),
        h('p', {}, `Euer Team hat ${score} von ${max} Aufgaben gelöst (${de((score / max) * 100)} %). Du bekommst +${xp} XP.`),
        h('button', { class: 'btn primary', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen')));
    }
  }
}

// =====================================================================
//  KLASSEN-BOSS (Schülerseite). Die Lehrkraft steuert über lehrer.html.
// =====================================================================
export function viewBoss(root, ctx) {
  if (!ctx.online()) return needOnline(root, ctx);
  ctx.setStatus('boss');
  let st = null, myAns = {}, xpSum = 0, deadline = 0, tick;
  const box = h('div', { class: 'card boss' }, h('div', { class: 'center' }, h('div', { class: 'bigicon wob' }, '👾'), h('h2', {}, 'Klassen-Boss'), h('p', {}, 'Warte, bis Frau Hopf den Boss-Kampf startet …')));
  root.append(box);
  const L = channel(`zmk-boss-${ctx.me.class_id}`, ctx.me.player_id, {
    track: () => ({ alias: ctx.me.alias, role: 'player' }),
    msg: (m) => { if (m.t === 'state') { st = m; draw(); } },
  });
  L?.ready.then(() => L.send({ t: 'hello', pid: ctx.me.player_id })).catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
  ctx.onLeave(() => { clearInterval(tick); L?.close(); ctx.setStatus('frei'); });
  function hp() { return h('div', { class: 'hp' }, h('div', { class: 'hpbar' }, h('i', { style: `width:${Math.max(0, (st.hp / st.hpMax) * 100)}%` })), h('small', {}, `Doktor Sauer: ${Math.max(0, Math.round(st.hp))} / ${st.hpMax} LP`)); }
  function draw() {
    clearInterval(tick);
    box.innerHTML = '';
    if (st.phase === 'lobby') { box.append(h('div', { class: 'center' }, h('div', { class: 'bigicon wob' }, '👾'), h('h2', {}, 'Du bist dabei!'), h('p', {}, 'Gleich geht es los. Schau nach vorn an die Tafel.'))); return; }
    if (st.phase === 'q') {
      deadline = Date.now() + st.left;
      const done = myAns[st.i] != null;
      const t = h('div', { class: 'qnum' });
      box.append(hp(), t, h('div', { class: 'qtext', html: st.q }));
      const opts = h('div', { class: 'qopts big' }, ...st.o.map((o, k) => h('button', { type: 'button', class: `qopt c${k}` + (myAns[st.i] === k ? ' sel' : ''), disabled: done, html: `<span class="sym">${SYM[k]}</span> ${o}`, onclick: () => {
        myAns[st.i] = k; L.send({ t: 'ans', pid: ctx.me.player_id, i: st.i, c: k, ms: Math.max(0, deadline - Date.now()) }); beep('tick'); draw();
      } })));
      box.append(opts);
      if (done) box.append(h('p', { class: 'center muted' }, '📨 Antwort abgegeben! Warte auf die Auflösung …'));
      const upd = () => { const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); t.textContent = `Frage ${st.i + 1} / ${st.n} · ⏱️ ${s} s`; };
      upd(); tick = setInterval(upd, 250);
      return;
    }
    if (st.phase === 'reveal') {
      const mine = myAns[st.i], ok = mine === st.a;
      if (st.i !== draw.lastRev) { draw.lastRev = st.i; if (ok) { xpSum += 8; beep('ok'); } else beep('bad'); }
      box.append(hp(), h('div', { class: 'center' }, h('div', { class: 'bigicon' }, mine == null ? '⏰' : ok ? '💥' : '🛡️'),
        h('h2', {}, mine == null ? 'Keine Antwort' : ok ? 'Treffer!' : 'Daneben!'),
        h('p', { html: `Richtig war: <b>${st.o[st.a]}</b>` }), st.ex ? h('p', { class: 'muted', html: st.ex }) : ''));
      return;
    }
    if (st.phase === 'end') {
      if (!draw.ended) { draw.ended = true; const bonus = st.win ? 20 : 5; xpSum += bonus; ctx.addXP(xpSum, 'boss'); if (st.win) { confetti(); beep('win'); } }
      box.append(h('div', { class: 'center' }, h('div', { class: 'bigicon' }, st.win ? '🎉' : '👾'), h('h2', {}, st.win ? 'Die Klasse hat Doktor Sauer besiegt!' : 'Doktor Sauer ist entkommen …'), h('p', {}, `Du bekommst +${xpSum} XP.`), h('button', { class: 'btn', onclick: () => ctx.go('#/spiele') }, 'Zu den Spielen')));
    }
  }
}
