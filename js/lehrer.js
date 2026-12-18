// Lehrerseite: Klassen, Übersicht, Boss-Kampf (Beamer). Das Passwort bleibt nur im Arbeitsspeicher.
import { $, h, esc, de, toast, confetti, beep } from './util.js';
import { STATIONEN, LEVEL } from './data.js';
import { api, channel, errText } from './online.js';
import { makeQuestions } from './games.js';

let PW = '';
const main = $('#main');
const studentURL = new URL('index.html', location.href).href.replace(/index\.html$/, '');
const lvl = (xp) => { let i = 0; while (i + 1 < LEVEL.length && xp >= LEVEL[i + 1][0]) i++; return LEVEL[i]; };
let cleanup = () => {};
function screen() { cleanup(); cleanup = () => {}; main.innerHTML = ''; }

// ---------------------------------------------------------------------
function viewLogin() {
  screen();
  const pw = h('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Lehrer-Passwort' });
  const err = h('p', { class: 'err' });
  main.append(h('form', { class: 'card login narrow', onsubmit: async (e) => {
    e.preventDefault(); err.textContent = '';
    try { const cls = await api.tClasses(pw.value); PW = pw.value; viewClasses(cls); } catch (e2) { err.textContent = errText(e2); }
  } }, h('h2', {}, '🔐 Lehrerseite'), h('p', { class: 'muted' }, 'Dasselbe Lehrer-Passwort wie beim Vokabelduell.'), h('label', {}, 'Passwort', pw), err, h('button', { class: 'btn primary xl' }, 'Anmelden')));
  pw.focus();
}

// ---------------------------------------------------------------------
//  Freigabe-Button (Spiele) je Klasse; die virtuellen Labore sind immer offen
function freigaben(c) {
  if (c.games_open === undefined) return [h('small', { class: 'err' }, 'Sperren noch nicht aktiv: zmk_schema.sql erneut ausführen.')];
  return [['spiele', 'games_open', '🎮 Spiele']].map(([was, feld, name]) => {
    const text = () => `${name}: ${c[feld] ? '🔓 frei' : '🔒 gesperrt'}`;
    const b = h('button', { type: 'button', class: 'btn' + (c[feld] ? ' primary' : ''), title: 'Anklicken zum Freigeben bzw. Sperren', onclick: async () => {
      b.disabled = true;
      try {
        const neu = (await api.tSetFlag(PW, c.id, was, !c[feld])).find((x) => x.id === c.id);
        c[feld] = neu[feld]; b.textContent = text(); b.classList.toggle('primary', c[feld]);
      } catch (e) { toast(errText(e), 'warn'); }
      b.disabled = false;
    } }, text());
    return b;
  });
}

// ---------------------------------------------------------------------
async function viewClasses(cls) {
  screen();
  if (!cls) { try { cls = await api.tClasses(PW); } catch (e) { return toast(errText(e), 'warn'); } }
  const name = h('input', { placeholder: 'z. B. 10a' }), code = h('input', { placeholder: 'z. B. proton' });
  main.append(h('div', { class: 'card' }, h('h2', {}, 'Meine Klassen'),
    cls.length ? h('div', { class: 'classlist' }, ...cls.map((c) => h('div', { class: 'classrow' },
      h('div', {}, h('b', {}, c.name), h('small', {}, `Klassencode: `, h('code', {}, c.code), ` · ${c.players} angemeldet`)),
      h('div', { class: 'row-btns' }, ...freigaben(c)),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn primary', onclick: () => viewBoss(c) }, '👾 Boss-Kampf'),
        h('button', { class: 'btn', onclick: () => viewOverview(c) }, '📊 Übersicht'),
        h('button', { class: 'btn ghost sm', title: 'Klasse löschen', onclick: async () => { if (!confirm(`Klasse ${c.name} mit allen Spielständen löschen?`)) return; try { viewClasses(await api.tDeleteClass(PW, c.id)); } catch (e) { toast(errText(e), 'warn'); } } }, '🗑'))))) : h('p', { class: 'muted' }, 'Noch keine Klasse angelegt.')),
  h('form', { class: 'card addclass', onsubmit: async (e) => {
    e.preventDefault();
    try { viewClasses(await api.tAddClass(PW, name.value, code.value)); toast('Klasse angelegt'); } catch (e2) { toast(errText(e2), 'warn'); }
  } }, h('h3', {}, '➕ Neue Klasse'), h('div', { class: 'inline' }, h('label', {}, 'Name', name), h('label', {}, 'Klassencode (für die Schüler:innen)', code), h('button', { class: 'btn primary' }, 'Anlegen'))),
  h('div', { class: 'card' }, h('h3', {}, 'So kommen die Schüler:innen hinein'), h('p', {}, 'Adresse: ', h('a', { href: studentURL, target: '_blank' }, studentURL)), h('p', { class: 'muted' }, 'Dann Klassencode, Vorname oder Spitzname und eine eigene 4-stellige PIN eingeben. Mit ?alle am Ende der Adresse sind alle Stationen sofort freigeschaltet.')));
}

// ---------------------------------------------------------------------
async function viewOverview(c) {
  screen();
  const box = h('div', { class: 'card' });
  main.append(h('p', {}, h('button', { class: 'btn ghost sm', onclick: () => viewClasses() }, '← Klassen')), box);
  async function load() {
    let d;
    try { d = await api.tOverview(PW, c.id); } catch (e) { box.innerHTML = esc(errText(e)); return; }
    const P = d.players;
    box.innerHTML = '';
    box.append(h('div', { class: 'ovhead' }, h('h2', {}, `📊 ${c.name}`), h('span', { class: 'muted' }, `${P.length} Schüler:innen · aktualisiert ${new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`), h('button', { class: 'btn sm', onclick: load }, '↻')));
    const st = STATIONEN;
    const tbl = h('table', { class: 'ovtab' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Name'), h('th', {}, 'XP'), ...st.map((s) => h('th', { title: s.titel }, s.icon)), h('th', { title: 'Duell · Team · Boss · Blitz' }, '🎮'), h('th', {}, 'zuletzt'), h('th', {}, ''))),
      h('tbody', {}, ...P.map((p) => h('tr', {},
        h('td', {}, h('b', {}, p.alias)), h('td', {}, `${lvl(p.xp)[2]} ${p.xp}`),
        ...st.map((s) => { const n = p.stations?.[s.id]; return h('td', { class: 'stc' }, n == null ? '·' : '★'.repeat(n) || '✓'); }),
        h('td', { class: 'small' }, ['duell', 'team', 'boss', 'blitz'].map((g) => p.games?.[g] || 0).join(' · ')),
        h('td', { class: 'small' }, new Date(p.last_seen).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })),
        h('td', {}, h('button', { class: 'iconbtn', title: 'Eintrag entfernen (z. B. unpassender Name)', onclick: async () => { if (!confirm(`${p.alias} entfernen?`)) return; try { await api.tRemove(PW, p.id); load(); } catch (e) { toast(errText(e), 'warn'); } } }, '✕'))))));
    box.append(h('h3', {}, 'Fortschritt'), h('div', { class: 'tblwrap' }, tbl), h('p', { class: 'note' }, 'Sterne je Station (★ ab 50 %, ★★ ab 75 %, ★★★ ab 90 % gelöst). XP und Sterne sind Übungsrückmeldungen, keine Bewertung.'));
  }
  load();
  const iv = setInterval(load, 20000);
  cleanup = () => clearInterval(iv);
}

// ---------------------------------------------------------------------
//  Boss-Kampf (Beamer)
// ---------------------------------------------------------------------
const BOSS = `<svg viewBox="0 0 220 200" class="bosssvg" aria-hidden="true">
  <g class="cl"><circle cx="40" cy="40" r="26" fill="#5fb35a"/><circle cx="180" cy="40" r="26" fill="#5fb35a"/><circle cx="40" cy="160" r="26" fill="#5fb35a"/><circle cx="180" cy="160" r="26" fill="#5fb35a"/></g>
  <g stroke="#6b645c" stroke-width="10" stroke-linecap="round"><line x1="60" y1="58" x2="90" y2="85"/><line x1="160" y1="58" x2="130" y2="85"/><line x1="60" y1="142" x2="90" y2="115"/><line x1="160" y1="142" x2="130" y2="115"/></g>
  <circle cx="110" cy="100" r="52" fill="#4a4541"/>
  <path d="M84 84 l18 8 M136 84 l-18 8" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <circle cx="94" cy="100" r="7" fill="#fff"/><circle cx="126" cy="100" r="7" fill="#fff"/><circle cx="126" cy="100" r="13" fill="none" stroke="#e0a326" stroke-width="3"/><line x1="138" y1="106" x2="150" y2="126" stroke="#e0a326" stroke-width="2"/>
  <path d="M92 124 q18 -12 36 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;

function viewBoss(c) {
  screen();
  let N = 10, SEC = 25;
  const setup = h('div', { class: 'card center' }, h('div', { class: 'bossart', html: BOSS }), h('h2', {}, `Boss-Kampf: ${c.name} gegen Doktor Sauer`),
    h('p', {}, 'Alle Schüler:innen öffnen am Handy „Spiele → Klassen-Boss“. Jede richtige Antwort schadet dem Boss, schnelle Antworten mehr. Liegen weniger als 40 % richtig, heilt er sich.'),
    h('div', { class: 'inline center' },
      h('label', {}, 'Fragen ', h('select', { onchange: (e) => (N = +e.target.value) }, ...[8, 10, 12, 15].map((n) => h('option', { value: n, selected: n === N }, n)))),
      h('label', {}, 'Sekunden pro Frage ', h('select', { onchange: (e) => (SEC = +e.target.value) }, ...[15, 20, 25, 30, 40].map((n) => h('option', { value: n, selected: n === SEC }, n))))),
    h('p', { class: 'muted' }, 'Zum Mitspielen müssen die Spiele freigegeben sein:'),
    h('div', { class: 'row-btns' }, freigaben(c)[0]),
    h('div', { class: 'row-btns' }, h('button', { class: 'btn primary xl', onclick: () => open() }, 'Boss-Raum öffnen'), h('button', { class: 'btn ghost', onclick: () => viewClasses() }, 'Zurück')));
  main.append(setup);
  function open() {
    screen();
    const Q = makeQuestions(N, Math.floor(Math.random() * 2 ** 31));
    let st = { t: 'state', phase: 'lobby' }, hp = 0, hpMax = 0, answers = {}, tmr, tick, qEnd = 0, i = -1;
    const stage = h('div', { class: 'card bossstage' });
    main.append(stage);
    const L = channel(`zmk-boss-${c.id}`, 'host', {
      track: () => ({ role: 'host' }),
      presence: () => draw(),
      msg: (m) => {
        if (m.t === 'hello') push();
        if (m.t === 'ans' && st.phase === 'q' && m.i === i && !answers[m.pid]) { answers[m.pid] = { c: m.c, ms: m.ms }; draw(); if (Object.keys(answers).length >= players().length) reveal(); }
      },
    });
    L?.ready.then(() => push()).catch(() => toast('Live-Verbindung fehlgeschlagen', 'warn'));
    cleanup = () => { clearTimeout(tmr); clearInterval(tick); try { L.send({ t: 'state', phase: 'end', win: false, hp, hpMax }); } catch { /* egal */ } L?.close(); };
    const players = () => (L ? L.members().filter((m) => m.role === 'player') : []);
    const push = () => { if (st.phase === 'q') st.left = Math.max(0, qEnd - Date.now()); L?.send(st); };
    function start() {
      const n = Math.max(1, players().length);
      hpMax = hp = Math.max(60, Math.round(n * N * 10 * 0.6));
      next();
    }
    function next() {
      i++;
      if (i >= N || hp <= 0) return end();
      answers = {};
      qEnd = Date.now() + SEC * 1000;
      st = { t: 'state', phase: 'q', i, n: N, q: Q[i].q, o: Q[i].o, hp, hpMax };
      push(); draw();
      clearTimeout(tmr); tmr = setTimeout(reveal, SEC * 1000 + 400);
    }
    function reveal() {
      if (st.phase !== 'q') return;
      clearTimeout(tmr);
      const q = Q[i], counts = [0, 0, 0, 0];
      let dmg = 0, right = 0;
      Object.values(answers).forEach((a) => { counts[a.c]++; if (a.c === q.a) { right++; dmg += 10 + Math.round(5 * Math.min(1, a.ms / (SEC * 1000))); } });
      const total = Math.max(1, players().length), rate = right / total;
      let heal = 0;
      if (rate < .4) heal = Math.round(hpMax * .05);
      hp = Math.min(hpMax, Math.max(0, hp - dmg + heal));
      st = { t: 'state', phase: 'reveal', i, n: N, q: q.q, o: q.o, a: q.a, hp, hpMax, counts, dmg, heal, right, total };
      push(); draw();
      beep(dmg ? 'ok' : 'bad');
    }
    function end() {
      st = { t: 'state', phase: 'end', win: hp <= 0, hp, hpMax };
      push(); draw();
      if (hp <= 0) { confetti(160); beep('win'); }
    }
    function draw() {
      clearInterval(tick);
      stage.innerHTML = '';
      const pl = players();
      const hpbar = () => h('div', { class: 'hp big' }, h('div', { class: 'hpbar' }, h('i', { style: `width:${hpMax ? (hp / hpMax) * 100 : 100}%` })), h('small', {}, hpMax ? `Doktor Sauer: ${hp} / ${hpMax} LP` : ''));
      if (st.phase === 'lobby') {
        stage.append(h('div', { class: 'bosslobby' },
          h('div', {}, h('div', { class: 'bossart wob', html: BOSS }), h('h2', {}, 'Doktor Sauer wartet …')),
          h('div', {}, h('p', { class: 'big' }, 'Handy raus! Öffnet:'), h('p', { class: 'url' }, studentURL), h('p', { class: 'big' }, 'Klassencode: ', h('code', { class: 'bigc' }, c.code), ' → Spiele → 👾 Klassen-Boss'),
            h('p', { class: 'big' }, `${pl.length} dabei`), h('div', { class: 'names' }, ...pl.map((p) => h('span', { class: 'pill' }, p.alias))),
            h('button', { class: 'btn primary xl', disabled: !pl.length, onclick: start }, pl.length ? `⚔️ Kampf starten (${N} Fragen)` : 'Warte auf Spieler:innen …'))));
        return;
      }
      if (st.phase === 'q') {
        const tl = h('div', { class: 'qnum big' });
        stage.append(h('div', { class: 'bosstop' }, h('div', { class: 'bossart sm', html: BOSS }), hpbar()), tl, h('div', { class: 'qtext beam', html: st.q }),
          h('div', { class: 'qopts beam' }, ...st.o.map((o, k) => h('div', { class: `qopt c${k}`, html: `<span class="sym">${['▲', '◆', '●', '■'][k]}</span> ${o}` }))),
          h('div', { class: 'row-btns' }, h('span', { class: 'big' }, `📨 ${Object.keys(answers).length} / ${pl.length} Antworten`), h('button', { class: 'btn', onclick: reveal }, 'Auflösen')));
        const u = () => { tl.textContent = `Frage ${st.i + 1} / ${st.n} · ⏱️ ${Math.max(0, Math.ceil((qEnd - Date.now()) / 1000))} s`; };
        u(); tick = setInterval(u, 250);
        return;
      }
      if (st.phase === 'reveal') {
        const mx = Math.max(1, ...st.counts);
        stage.append(h('div', { class: 'bosstop' }, h('div', { class: `bossart sm ${st.dmg ? 'hit' : ''}`, html: BOSS }), hpbar()),
          h('div', { class: 'qtext beam', html: st.q }),
          h('div', { class: 'bars' }, ...st.o.map((o, k) => h('div', { class: `barrow ${k === st.a ? 'ok' : ''}` }, h('span', { class: `sym c${k}` }, ['▲', '◆', '●', '■'][k]), h('div', { class: 'barbox' }, h('i', { class: `c${k}`, style: `width:${(st.counts[k] / mx) * 100}%` }), h('span', { html: o })), h('b', {}, st.counts[k])))),
          h('p', { class: 'big center' }, `💥 ${st.dmg} Schaden · ${st.right} von ${st.total} richtig${st.heal ? ` · 🩹 Der Boss heilt sich um ${st.heal}!` : ''}`),
          h('div', { class: 'row-btns' }, h('button', { class: 'btn primary xl', onclick: next }, hp <= 0 ? '🏁 Boss besiegt!' : st.i + 1 < st.n ? 'Nächste Frage ➜' : 'Zum Ergebnis')));
        return;
      }
      if (st.phase === 'end') {
        stage.append(h('div', { class: 'center' }, h('div', { class: `bossart ${st.win ? 'down' : 'wob'}`, html: BOSS }),
          h('h2', { class: 'huge' }, st.win ? '🎉 Doktor Sauer ist besiegt!' : '👾 Doktor Sauer ist entkommen …'),
          h('p', { class: 'big' }, st.win ? 'Starke Teamleistung der ganzen Klasse!' : `Ihm fehlten nur noch ${hp} Lebenspunkte. Revanche?`),
          h('div', { class: 'row-btns' }, h('button', { class: 'btn primary', onclick: () => viewBoss(c) }, 'Neuer Kampf'), h('button', { class: 'btn', onclick: () => viewClasses() }, 'Zu den Klassen'))));
      }
    }
    draw();
  }
}

viewLogin();
