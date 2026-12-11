// Peer-to-peer über Trystero (Nostr-Signalisierung, danach direkt per WebRTC).
// Architektur: Der Gastgeber hält den Spielzustand und schickt jedem Spieler
// nur seine eigene Sicht. Gäste senden lediglich ihre Züge.
import { joinRoom } from '../vendor/trystero.mjs';

const APP_ID = 'orlan-kartenspiel.p2p/v1';

export function randomCode(len = 8) {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function inviteUrl(code) {
  const u = new URL(location.href);
  u.hash = `raum=${code}`;
  u.search = '';
  return u.toString();
}

export function roomFromUrl() {
  const m = location.hash.match(/raum=([a-z0-9]+)/i);
  return m ? m[1].toLowerCase() : null;
}

/** Gemeinsame Verbindungsschicht für Gastgeber und Gast. */
export class Net {
  constructor(code) {
    this.code = code;
    this.room = joinRoom({ appId: APP_ID, password: `orlan-${code}`, identity: 'none' }, `tisch-${code}`);
    const mk = (name) => this.room.makeAction(name);
    this.hello = mk('hello');   // Gast → Gastgeber: {token, name}
    this.lobby = mk('lobby');   // Gastgeber → alle: Sitzplätze
    this.view = mk('view');     // Gastgeber → einzelner Gast: Spielsicht
    this.act = mk('act');       // Gast → Gastgeber: Zug / Aktion
    this.chat = mk('chat');     // alle: kurze Reaktionen
    this.bye = mk('bye');       // Gastgeber → Gast: abgewiesen
  }
  onJoin(fn) { return this.room.onPeerJoin((ctx) => fn(ctx.peerId)); }
  onLeave(fn) { return this.room.onPeerLeave((ctx) => fn(ctx.peerId)); }
  onError(fn) { return this.room.onError(fn); }
  peerCount() { return Object.keys(this.room.getPeers()).length; }
  async leave() { try { await this.room.leave(); } catch { /* egal */ } }
}

export function playerToken() {
  let t = sessionStorage.getItem('orlan-token');
  if (!t) { t = randomCode(16); sessionStorage.setItem('orlan-token', t); }
  return t;
}
