// Aufgaben-Engine. Jede Aufgabe: erster Versuch zählt voll, Verbesserung zählt halb.
// renderTask(box, task, done) ruft done(score 0..1, extra) genau einmal auf.
import { h, rich, plain, shuffle, beep, de } from './util.js';

export function renderTask(box, task, done) {
  box.innerHTML = '';
  const card = h('div', { class: 'task' });
  card.append(h('p', { class: 'q', html: rich(task.q) }));
  if (task.src) card.append(h('p', { class: 'src' }, 'Aufgabe ' + task.src));
  const body = h('div', { class: 'tbody' });
  const foot = h('div', { class: 'tfoot' });
  const msg = h('div', { class: 'tmsg', 'aria-live': 'polite' });
  card.append(body, msg, foot);
  box.append(card);
  const finish = (score, extra) => {
    if (task.ex) msg.append(h('div', { class: 'ex', html: '💡 ' + rich(task.ex) }));
    done(score, extra);
  };
  const T = { mc, cls: slots, pick: slots, gap: slots, match: slots, order, self }[task.t];
  T(task, body, foot, msg, finish);
}

const say = (msg, kind, html) => { msg.className = 'tmsg ' + kind; msg.innerHTML = html; };
const btn = (label, on, cls = 'btn') => h('button', { class: cls, type: 'button', onclick: on }, label);

// ---------- Multiple Choice ----------
function mc(task, body, foot, msg, finish) {
  const order = shuffle(task.opts.map((_, i) => i));
  let sel = null, tries = 0;
  const list = h('div', { class: 'opts' });
  const els = order.map((i) => {
    const b = h('button', { class: 'opt', type: 'button', html: rich(task.opts[i]), onclick: () => { if (b.disabled) return; sel = i; els.forEach((x) => x.classList.toggle('sel', x === b)); check.disabled = false; } });
    b.dataset.i = i; list.append(b); return b;
  });
  body.append(list);
  const check = btn('Prüfen', () => {
    if (sel == null) return;
    tries++;
    const ok = sel === task.a;
    const el = els.find((x) => +x.dataset.i === sel);
    if (ok) {
      el.classList.add('ok'); beep('ok');
      say(msg, 'good', tries === 1 ? '✅ Richtig!' : '✅ Jetzt stimmt es!');
      end(tries === 1 ? 1 : .5);
    } else {
      el.classList.add('bad'); el.disabled = true; beep('bad');
      const fb = task.fb?.[sel];
      if (tries === 1) { say(msg, 'warn', '❌ Noch nicht. ' + (fb ? rich(fb) : '') + ' <b>Ein Versuch noch!</b>'); sel = null; check.disabled = true; els.forEach((x) => x.classList.remove('sel')); }
      else { els.find((x) => +x.dataset.i === task.a).classList.add('ok'); say(msg, 'bad', '❌ ' + (fb ? rich(fb) : '') + ' Die richtige Antwort ist markiert.'); end(0); }
    }
  }, 'btn primary');
  check.disabled = true;
  foot.append(check);
  function end(s) { els.forEach((x) => (x.disabled = true)); check.remove(); finish(s); }
}

// ---------- Zeilen mit Auswahl (cls, pick, match, gap) ----------
function slots(task, body, foot, msg, finish) {
  let S = [];
  if (task.t === 'cls') S = task.items.map(([l, a]) => ({ l, o: task.cats, a }));
  if (task.t === 'pick') S = task.items.map((x) => ({ l: x.l, o: x.o, a: x.a }));
  if (task.t === 'match') { const rights = shuffle(task.pairs.map((p) => p[1])); S = shuffle(task.pairs).map(([l, r]) => ({ l, o: rights, a: rights.indexOf(r), select: true })); }
  if (task.t === 'cls' || task.t === 'match') S = shuffle(S);
  if (task.t === 'gap') {
    const p = h('p', { class: 'gaptext' });
    task.text.split(/(\[[^\]]+\])/).forEach((part) => {
      const m = part.match(/^\[(.+)\]$/);
      if (!m) { p.insertAdjacentHTML('beforeend', rich(part)); return; }
      const opts = m[1].split('|'); const mix = shuffle(opts.map((_, i) => i));
      const s = { o: mix.map((i) => opts[i]), a: mix.indexOf(0), select: true };
      s.el = mkSelect(s); p.append(s.el); S.push(s);
    });
    body.append(p);
  } else {
    const tbl = h('div', { class: 'rows' + (task.wide ? ' wide' : '') });
    S.forEach((s) => {
      const row = h('div', { class: 'row' }, h('div', { class: 'rl', html: rich(s.l) }));
      if (s.select) { s.el = mkSelect(s); row.append(s.el); }
      else {
        const seg = h('div', { class: 'seg' });
        s.btns = s.o.map((o, i) => { const b = h('button', { type: 'button', class: 'sb', html: rich(o), onclick: () => { if (s.locked) return; s.v = i; s.btns.forEach((x) => x.classList.toggle('sel', x === b)); upd(); } }); seg.append(b); return b; });
        row.append(seg); s.el = row;
      }
      s.row = row; tbl.append(row);
    });
    body.append(tbl);
  }
  function mkSelect(s) {
    const sel = h('select', { class: 'gap', 'aria-label': 'Auswahl' }, h('option', { value: '' }, '…'), ...s.o.map((o, i) => h('option', { value: i }, plain(o))));
    sel.addEventListener('change', () => { s.v = sel.value === '' ? undefined : +sel.value; upd(); });
    return sel;
  }
  let tries = 0, c1 = 0;
  const check = btn('Prüfen', run, 'btn primary'); check.disabled = true; foot.append(check);
  function upd() { check.disabled = S.some((s) => s.v === undefined && !s.locked); }
  function mark(s, ok) {
    const t = s.btns ? s.row : s.el;
    t.classList.remove('ok', 'bad'); t.classList.add(ok ? 'ok' : 'bad');
  }
  function run() {
    tries++;
    let c = 0;
    S.forEach((s) => {
      if (s.locked) return;
      const ok = s.v === s.a;
      mark(s, ok);
      if (ok) { c++; s.locked = true; lock(s); }
    });
    if (tries === 1) c1 = c;
    const n = S.length, left = S.filter((s) => !s.locked);
    if (!left.length) { beep('ok'); say(msg, 'good', tries === 1 ? `✅ Alles richtig! (${n}/${n})` : '✅ Jetzt ist alles richtig!'); return end(tries === 1 ? 1 : (c1 + .5 * (n - c1)) / n); }
    if (tries === 1) {
      beep('bad'); say(msg, 'warn', `${c} von ${n} richtig. Die roten Felder kannst du einmal verbessern.`);
      left.forEach((s) => { s.v = undefined; if (s.btns) s.btns.forEach((b) => b.classList.remove('sel')); else s.el.value = ''; });
      check.textContent = 'Verbessern'; upd();
    } else {
      left.forEach((s) => { lock(s); reveal(s); });
      say(msg, 'bad', `Die richtigen Lösungen sind jetzt eingetragen.`);
      end((c1 + .5 * c) / n);
    }
  }
  function lock(s) { s.locked = true; if (s.btns) s.btns.forEach((b) => (b.disabled = true)); else s.el.disabled = true; }
  function reveal(s) {
    if (s.btns) { s.btns.forEach((b, i) => b.classList.toggle('sel', i === s.a)); s.row.classList.add('rev'); }
    else { s.el.value = s.a; s.el.classList.add('rev'); }
  }
  function end(sc) { check.remove(); finish(sc); }
}

// ---------- Reihenfolge ----------
function order(task, body, foot, msg, finish) {
  const n = task.items.length;
  const pool = h('div', { class: 'pool' }), slotsEl = h('ol', { class: 'olist' });
  const fixed = Array(n).fill(null); let seq = [];
  const chips = shuffle(task.items.map((_, i) => i)).map((i) => {
    const c = h('button', { type: 'button', class: 'chipbtn', html: rich(task.items[i]), onclick: () => { if (c.disabled) return; seq.push(i); c.disabled = true; draw(); } });
    c.dataset.i = i; pool.append(c); return c;
  });
  body.append(h('p', { class: 'hint' }, 'Tippe die Kärtchen nacheinander an.'), pool, slotsEl);
  const reset = btn('↺ Neu ordnen', () => { seq = []; chips.forEach((c) => { if (!fixed.includes(+c.dataset.i)) c.disabled = false; }); draw(); }, 'btn ghost');
  const check = btn('Prüfen', run, 'btn primary');
  foot.append(reset, check);
  let tries = 0, c1 = 0;
  function current() { const out = fixed.slice(); let k = 0; for (let p = 0; p < n; p++) if (out[p] == null) out[p] = seq[k++] ?? null; return out; }
  function draw() {
    slotsEl.innerHTML = '';
    current().forEach((i, p) => slotsEl.append(h('li', { class: 'slot' + (fixed[p] != null ? ' ok' : '') + (i == null ? ' empty' : ''), html: i == null ? '…' : rich(task.items[i]) })));
    check.disabled = current().includes(null);
  }
  function run() {
    tries++;
    const cur = current(); let c = 0;
    cur.forEach((i, p) => { if (fixed[p] == null && i === p) { fixed[p] = p; c++; } });
    if (tries === 1) c1 = c;
    seq = [];
    if (fixed.every((x) => x != null)) { beep('ok'); draw(); say(msg, 'good', tries === 1 ? '✅ Perfekt geordnet!' : '✅ Jetzt stimmt die Reihenfolge!'); return end(tries === 1 ? 1 : (c1 + .5 * (n - c1)) / n); }
    if (tries === 1) {
      beep('bad'); chips.forEach((ch) => { ch.disabled = fixed.includes(+ch.dataset.i); }); draw();
      say(msg, 'warn', `${c} von ${n} Plätzen stimmen (grün). Ordne den Rest neu.`); check.textContent = 'Verbessern';
    } else {
      for (let p = 0; p < n; p++) fixed[p] = p; draw();
      say(msg, 'bad', 'Hier ist die richtige Reihenfolge.'); end((c1 + .5 * c) / n);
    }
  }
  function end(sc) { reset.remove(); check.remove(); chips.forEach((c) => (c.disabled = true)); pool.remove(); finish(sc); }
  draw();
}

// ---------- Freitext auf Papier mit Erwartungshorizont (Selbstkontrolle) ----------
function self(task, body, foot, msg, finish) {
  const max = task.check.reduce((s, [p]) => s + p, 0);
  body.append(h('p', { class: 'hint' }, `✍️ Schreibe deine Antwort in GoodNotes (oder auf Papier) (${de(max)} Punkte). Öffne danach den Erwartungshorizont.`));
  const open = btn('Ich habe geschrieben: Erwartungshorizont zeigen', () => {
    open.remove();
    const boxes = [];
    const list = h('div', { class: 'ehz' }, h('p', { class: 'hint' }, 'Hake nur ab, was wirklich in deinen Notizen steht.'), ...task.check.map(([p, t]) => {
      const c = h('input', { type: 'checkbox', onchange: sum }); boxes.push([c, p]);
      return h('label', { class: 'ehrow' }, c, h('span', { html: rich(t) }), h('b', {}, `${de(p, p % 1 ? 1 : 0)} P`));
    }));
    const out = h('p', { class: 'ehsum', 'aria-live': 'polite' });
    body.append(list, out);
    const val = () => boxes.reduce((s, [c, p]) => s + (c.checked ? p : 0), 0);
    function sum() { out.textContent = `${de(val(), val() % 1 ? 1 : 0)} von ${de(max)} Punkten`; }
    sum();
    const ok = btn('Punkte übernehmen', () => {
      const sc = val() / max; ok.remove(); boxes.forEach(([c]) => (c.disabled = true)); beep(sc >= .5 ? 'ok' : 'tick');
      say(msg, sc >= .75 ? 'good' : 'warn', sc >= .9 ? '✅ Stark!' : sc >= .5 ? '👍 Gute Grundlage. Ergänze die fehlenden Punkte in deinen Notizen.' : '🔁 Ergänze die fehlenden Punkte auf deinem Blatt und wiederhole die passende Station.');
      finish(sc);
    }, 'btn primary');
    foot.append(ok);
  }, 'btn primary');
  foot.append(open);
}
