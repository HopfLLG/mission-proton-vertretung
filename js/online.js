// Supabase-Anbindung: Anmeldung, Fortschritt, Rangliste, Live-Kanäle
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

let sb = null;
export function client() {
  if (!sb) {
    if (!window.supabase || !SUPABASE_URL || SUPABASE_URL.includes('DEIN')) return null;
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, storageKey: 'sb10-auth' },
      realtime: { params: { eventsPerSecond: 20 } },
    });
  }
  return sb;
}

const MSG = {
  BAD_CODE: 'Diesen Klassencode gibt es nicht. Frag deine Lehrkraft.',
  BAD_ALIAS: 'Der Name braucht 2 bis 20 Zeichen (Buchstaben, Ziffern, Leerzeichen).',
  BAD_PIN: 'Die PIN muss aus genau 4 Ziffern bestehen.',
  ALIAS_TAKEN: 'Diesen Namen gibt es in der Klasse schon. Gib deine PIN vom ersten Mal ein oder wähle einen anderen Namen.',
  BAD_PLAYER: 'Deine Anmeldung ist nicht mehr gültig. Bitte neu anmelden.',
  BAD_TEACHER: 'Lehrer-Passwort falsch.',
  CODE_TAKEN: 'Diesen Klassencode gibt es schon.',
  BAD_INPUT: 'Bitte Name und Klassencode (mind. 3 Zeichen) angeben.',
};
export const isMissing = (e) => /function .* does not exist|Could not find the function|PGRST202/i.test(`${e?.code || ''} ${e?.message || e}`);
export function errText(e) {
  const m = String(e?.message || e || '');
  for (const k of Object.keys(MSG)) if (m.includes(k)) return MSG[k];
  if (isMissing(e)) return 'Die Datenbank ist noch nicht eingerichtet (Lehrkraft: zmk_schema.sql ausführen).';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Keine Verbindung zum Server. Prüfe das Internet.';
  return 'Fehler: ' + m;
}

async function rpc(fn, args) {
  const c = client();
  if (!c) throw new Error('Failed to fetch');
  const { data, error } = await c.rpc(fn, args);
  if (error) throw error;
  return data;
}

export const api = {
  join: (code, alias, pin) => rpc('zmk_join', { p_code: code, p_alias: alias, p_pin: pin }),
  sync: (me, xp, stations, game) => rpc('zmk_sync', { p_player: me.player_id, p_secret: me.secret, p_xp: xp, p_stations: stations, p_game: game || null }),
  drops: (me, drops) => rpc('zmk_set_drops', { p_player: me.player_id, p_secret: me.secret, p_drops: drops }),
  board: (me) => rpc('zmk_board', { p_player: me.player_id, p_secret: me.secret }),
  flags: (me) => rpc('zmk_flags', { p_player: me.player_id, p_secret: me.secret }),
  // Lehrerseite
  tSetFlag: (code, cls, what, open) => rpc('zmk_teacher_set_flag', { p_code: code, p_class: cls, p_what: what, p_open: open }),
  tClasses: (code) => rpc('zmk_teacher_classes', { p_code: code }),
  tAddClass: (code, name, cc) => rpc('zmk_teacher_add_class', { p_code: code, p_name: name, p_class_code: cc }),
  tOverview: (code, cls) => rpc('zmk_teacher_overview', { p_code: code, p_class: cls }),
  tRemove: (code, pid) => rpc('zmk_teacher_remove_player', { p_code: code, p_player: pid }),
  tDeleteClass: (code, cls) => rpc('zmk_teacher_delete_class', { p_code: code, p_class: cls }),
};

// Live-Kanal mit Presence und Broadcast
export function channel(name, key, handlers = {}) {
  const c = client();
  if (!c) return null;
  const ch = c.channel(name, { config: { broadcast: { self: false }, presence: { key: key || 'x' + Math.random().toString(36).slice(2) } } });
  ch.on('presence', { event: 'sync' }, () => handlers.presence?.(ch.presenceState()));
  ch.on('broadcast', { event: 'm' }, ({ payload }) => handlers.msg?.(payload));
  const api = {
    ch,
    ready: new Promise((res, rej) => {
      ch.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') { if (handlers.track) await ch.track(handlers.track()); res(); }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') rej(new Error('Live-Verbindung fehlgeschlagen'));
      });
    }),
    send: (payload) => ch.send({ type: 'broadcast', event: 'm', payload }),
    track: (obj) => ch.track(obj),
    members: () => Object.entries(ch.presenceState()).map(([k, v]) => ({ key: k, ...(v[0] || {}) })),
    close: () => { try { c.removeChannel(ch); } catch { /* egal */ } },
  };
  return api;
}
