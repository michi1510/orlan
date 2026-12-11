// Orlan – Steuerung, Oberfläche und Mehrspieler-Ablauf.
import * as E from './engine.js';
import { chooseMove } from './ai.js';
import { Net, randomCode, inviteUrl, roomFromUrl, playerToken } from './net.js';
import { cardEl, backEl, cardText } from './cards.js';
import { t, hasText, applyStatic, setLang, getLang, LANGUAGES } from './i18n.js';
import qrcode from '../vendor/qrcode.mjs';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const BOT_NAMES = ['Greta', 'Anton', 'Lotte', 'Bruno', 'Hedi', 'Karl', 'Fritzi', 'Otto', 'Ilse', 'Emil'];
const BOT_DELAY = 1250;

// ───────── Einstellungen ─────────
const prefs = Object.assign({ name: '', players: 2, level: 'normal' }, JSON.parse(localStorage.getItem('orlan-prefs') || '{}'));
const savePrefs = () => localStorage.setItem('orlan-prefs', JSON.stringify(prefs));
const YOU_NAMES = ['Du', 'You', 'Toi', 'أنت'];
const isDefaultName = (name) => YOU_NAMES.includes(name);
// Ohne eingegebenen Namen: allein „Du“, online ein Name, der auch für die anderen am Tisch passt
const myName = (fallback = t('you')) => (($('#player-name').value || '').trim().slice(0, 16)) || fallback;

// ───────── Sitzung ─────────
// mode: 'local' (gegen Computer), 'host' (Gastgeber online), 'guest' (Gast online)
let S = null;
let ui = { sel: null, take: [], lastMoveId: null, logRound: null, shownResult: null, prevView: null };

function showScreen(id) {
  $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  window.scrollTo(0, 0);
}

function toast(msg, ms = 3200) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = msg;
  $('#toasts').append(t);
  setTimeout(() => t.remove(), ms);
}

// ───────── Menü ─────────
function initMenu() {
  $('#player-name').value = prefs.name;
  const setSeg = (attr, val) => $$(`[data-${attr}]`).forEach((b) => {
    const on = b.dataset[attr] === String(val);
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on);
  });
  setSeg('players', prefs.players);
  setSeg('level', prefs.level);
  $$('[data-players]').forEach((b) => b.addEventListener('click', () => { prefs.players = Number(b.dataset.players); setSeg('players', prefs.players); savePrefs(); }));
  $$('[data-level]').forEach((b) => b.addEventListener('click', () => { prefs.level = b.dataset.level; setSeg('level', prefs.level); savePrefs(); }));
  $('#player-name').addEventListener('change', () => { prefs.name = $('#player-name').value.trim().slice(0, 16); savePrefs(); });

  $('#btn-solo').addEventListener('click', startSolo);
  $('#btn-host').addEventListener('click', () => needsOnline(hostTable)());
  $('#btn-join').addEventListener('click', () => needsOnline(joinTable)(roomFromUrl()));
  $('#btn-cancel-join').addEventListener('click', () => { history.replaceState(null, '', location.pathname); showInvite(null); });

  buildFan();
}

// ───────── Sprache ─────────
function initLanguage() {
  $$('.lang-select').forEach((sel) => {
    sel.innerHTML = LANGUAGES.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');
    sel.value = getLang();
    sel.addEventListener('change', () => setLang(sel.value));
  });
  applyStatic();
  document.addEventListener('langchange', () => {
    $$('.lang-select').forEach((sel) => { sel.value = getLang(); });
    buildFan();
    if (S?.code) {
      const h = $('#qr-holder');
      $('#btn-qr').textContent = t(h.hidden ? 'qrShow' : 'qrHide');
      if (!h.hidden) renderQR(h, $('#invite-link').value);
    }
    if ($('#screen-lobby').classList.contains('active')) renderLobby();
    if (S?.view && $('#screen-game').classList.contains('active')) {
      render(S.view);
      if ($('#dlg-round').open) showRoundResult(S.view);
    }
    $('#caption').innerHTML = S?.view?.lastMove ? moveText(S.view, S.view.lastMove) : '';
  });
}

function buildFan() {
  const fan = $('.logo-fan');
  fan.innerHTML = '';
  [null, '10D', '2C', 'JS', null].forEach((id, i) => {
    const c = id ? cardEl(id) : backEl();
    c.style.transform = `translateX(-50%) rotate(${(i - 2) * 13}deg)`;
    c.style.zIndex = i;
    fan.append(c);
  });
}

function showInvite(code) {
  $('#invite-panel').hidden = !code;
  $('#menu-join').hidden = !code;
  $('#menu-main').hidden = !!code;
  if (code) $('#invite-code').textContent = code;
}

function randomBotNames(exclude) {
  return E.shuffle(BOT_NAMES.filter((n) => !exclude.includes(n)));
}

// ───────── Spiel gegen den Computer ─────────
function startSolo() {
  prefs.name = $('#player-name').value.trim().slice(0, 16); savePrefs();
  leaveSession();
  const n = prefs.players;
  const names = randomBotNames([myName()]);
  const players = [{ name: myName(), kind: 'human' }];
  for (let i = 1; i < n; i++) players.push({ name: names[i - 1], kind: 'bot' });
  S = { mode: 'local', mySeat: 0, level: prefs.level, state: E.createGame(players) };
  enterGame();
}

function enterGame() {
  ui = { sel: null, take: [], lastMoveId: null, logRound: null, shownResult: null, prevView: null };
  $('#log').innerHTML = '';
  $('#btn-invite-ingame').hidden = S.mode !== 'host';
  showScreen('screen-game');
  stateChanged();
}

/** Nach jeder Zustandsänderung (lokal oder Gastgeber). */
function stateChanged() {
  if (S.mode === 'guest') return;
  if (S.mode === 'host') {
    broadcastViews();
    saveHost();
  }
  render(E.viewFor(S.state, S.mySeat));
  scheduleBot();
}

function scheduleBot() {
  clearTimeout(S.botTimer);
  const st = S.state;
  if (!st || st.phase !== 'playing') return;
  if (st.players[st.current].kind !== 'bot') return;
  const delay = BOT_DELAY + (st.lastMove?.newDeal ? 700 : 0) + (st.moveNo === 0 ? 600 : 0);
  S.botTimer = setTimeout(() => {
    const seat = st.current;
    if (st.phase !== 'playing' || st.players[seat].kind !== 'bot') return;
    E.applyMove(st, seat, chooseMove(st, seat, S.level));
    stateChanged();
  }, delay);
}

function submitMove(move) {
  if (S.mode === 'guest') {
    S.net.act.send({ type: 'move', card: move.card, take: move.take }, { target: S.hostPeer });
    S.pending = true;
    renderHand(S.view);
    return;
  }
  try {
    E.applyMove(S.state, S.mySeat, move);
  } catch (e) {
    toast(t('illegal'));
    return;
  }
  stateChanged();
}

function controlNextRound() {
  if (S.mode === 'guest') return;
  const st = S.state;
  if (st.phase === 'roundEnd') E.startRound(st);
  else if (st.phase === 'gameOver') {
    S.state = E.createGame(st.players.map((p) => ({ name: p.name, kind: p.kind })), { dealer: (st.dealer + 1) % st.numPlayers });
    ui.logRound = null;
    $('#log').innerHTML = '';
  }
  $('#dlg-round').close();
  stateChanged();
}

// ───────── Gastgeber ─────────
function hostTable(resume = null) {
  prefs.name = $('#player-name').value.trim().slice(0, 16); savePrefs();
  leaveSession();
  const code = resume?.code || randomCode();
  const token = playerToken();
  S = {
    mode: 'host', code, mySeat: 0, level: resume?.level || prefs.level,
    numPlayers: resume?.numPlayers || prefs.players,
    seats: resume?.seats || [{ kind: 'human', name: myName(t('hostName')), token }, null, null, null],
    started: resume?.started || false,
    state: resume?.state || null,
    net: new Net(code),
  };
  // Nach einem Neuladen sind alle Gäste zunächst getrennt
  S.seats.forEach((s, i) => {
    if (s && s.kind === 'remote') {
      s.peerId = null; s.away = true;
      if (S.state) S.state.players[i].kind = 'bot';
    }
  });
  history.replaceState(null, '', `#raum=${code}`);
  wireHostNet();
  setupInviteUI(code);
  if (S.started) enterGame();
  else { renderLobby(); showScreen('screen-lobby'); }
}

function wireHostNet() {
  const { net } = S;
  net.hello.onMessage((data, { peerId }) => onHello(data, peerId));
  net.act.onMessage((data, { peerId }) => onAct(data, peerId));
  net.chat.onMessage((data) => showReaction(data));
  net.onJoin(() => setNetStatus());
  net.onLeave((peerId) => { onPeerLeft(peerId); setNetStatus(); });
  net.onError((err) => { if (err.code === 'relay-failed') setNetStatus(t('relayFail')); });
  setNetStatus();
}

function setNetStatus(text) {
  const el = $('#net-status');
  const n = S?.net ? S.net.peerCount() : 0;
  el.classList.toggle('ok', n > 0);
  el.textContent = text || (n > 0 ? t('netConnected', { n }) : S?.mode === 'guest' ? t('netSearching') : t('netWaiting'));
}

function seatOfPeer(peerId) {
  return S.seats.findIndex((s) => s && s.peerId === peerId);
}

function onHello(data, peerId) {
  if (S.mode !== 'host' || !data || typeof data.token !== 'string') return;
  const name = String(data.name || t('guest')).trim().slice(0, 16) || t('guest');
  let seat = S.seats.findIndex((s) => s && s.token === data.token);
  if (seat >= 0 && S.seats[seat].kind !== 'human') {
    Object.assign(S.seats[seat], { peerId, away: false, kind: 'remote' });
    if (S.state) {
      S.state.players[seat].kind = 'remote';
      toast(t('backAtTable', { name: esc(S.seats[seat].name) }));
    }
  } else if (seat < 0 && !S.started) {
    seat = S.seats.slice(0, S.numPlayers).findIndex((s) => !s);
    if (seat < 0) { S.net.bye.send({ code: 'byeFull', reason: t('byeFull') }, { target: peerId }); return; }
    const taken = S.seats.filter(Boolean).map((s) => s.name);
    let finalName = name; let k = 2;
    while (taken.includes(finalName)) finalName = `${name} ${k++}`;
    S.seats[seat] = { kind: 'remote', name: finalName, token: data.token, peerId };
    toast(t('seated', { name: esc(finalName) }));
  } else if (seat < 0) {
    S.net.bye.send({ code: 'byeRunning', reason: t('byeRunning') }, { target: peerId });
    return;
  } else {
    return;
  }
  broadcastLobby();
  if (S.started) stateChanged();
}

function onAct(data, peerId) {
  if (S.mode !== 'host' || !S.started || !data) return;
  const seat = seatOfPeer(peerId);
  if (seat < 0) return;
  if (data.type === 'move') {
    try {
      E.applyMove(S.state, seat, { card: String(data.card), take: Array.isArray(data.take) ? data.take.map(String) : [] });
      stateChanged();
    } catch {
      S.net.view.send(E.viewFor(S.state, seat), { target: peerId });
    }
  }
}

function onPeerLeft(peerId) {
  if (S.mode !== 'host') return;
  const seat = seatOfPeer(peerId);
  if (seat < 0) return;
  const s = S.seats[seat];
  if (!S.started) {
    S.seats[seat] = null;
    toast(t('leftTable', { name: esc(s.name) }));
  } else {
    s.peerId = null; s.away = true;
    S.state.players[seat].kind = 'bot';
    toast(t('awayBot', { name: esc(s.name) }));
    stateChanged();
  }
  broadcastLobby();
}

function lobbyPayload() {
  return {
    code: S.code, numPlayers: S.numPlayers, started: S.started,
    seats: S.seats.map((s) => (s ? { name: s.name, kind: s.kind, away: !!s.away } : null)),
  };
}

function broadcastLobby() {
  const base = lobbyPayload();
  S.seats.forEach((s, i) => {
    if (s && s.kind === 'remote' && s.peerId) S.net.lobby.send({ ...base, you: i }, { target: s.peerId });
  });
  if (!S.started) renderLobby();
}

function broadcastViews() {
  S.seats.forEach((s, i) => {
    if (s && s.kind === 'remote' && s.peerId && !s.away) S.net.view.send(E.viewFor(S.state, i), { target: s.peerId });
  });
}

function saveHost() {
  const data = { code: S.code, level: S.level, numPlayers: S.numPlayers, seats: S.seats, started: S.started, state: S.state };
  sessionStorage.setItem(`orlan-host-${S.code}`, JSON.stringify(data));
}

function startHostGame() {
  const n = S.numPlayers;
  const names = randomBotNames(S.seats.filter(Boolean).map((s) => s.name));
  for (let i = 0; i < n; i++) if (!S.seats[i]) S.seats[i] = { kind: 'bot', name: names.pop() };
  for (let i = n; i < 4; i++) S.seats[i] = null;
  const players = S.seats.slice(0, n).map((s) => ({ name: s.name, kind: s.kind === 'remote' ? (s.away ? 'bot' : 'remote') : s.kind }));
  S.state = E.createGame(players);
  S.started = true;
  broadcastLobby();
  enterGame();
}

// ───────── Gast ─────────
function joinTable(code) {
  if (!code) return;
  prefs.name = $('#player-name').value.trim().slice(0, 16); savePrefs();
  leaveSession();
  sessionStorage.setItem(`orlan-joined-${code}`, '1');
  S = { mode: 'guest', code, net: new Net(code), hostPeer: null, view: null, lobby: null, mySeat: null };
  const { net } = S;
  const hello = { token: playerToken(), name: myName(t('guest')) };
  net.onJoin((peerId) => { net.hello.send(hello, { target: peerId }); setNetStatus(); });
  net.lobby.onMessage((data, { peerId }) => {
    S.hostPeer = peerId; S.lobby = data; S.mySeat = data.you;
    if (!data.started) {
      if (!$('#screen-lobby').classList.contains('active')) showScreen('screen-lobby');
      renderLobby();
    }
  });
  net.view.onMessage((view, { peerId }) => {
    S.hostPeer = peerId; S.pending = false;
    if (!$('#screen-game').classList.contains('active')) {
      ui = { sel: null, take: [], lastMoveId: null, logRound: null, shownResult: null, prevView: null };
      $('#log').innerHTML = '';
      showScreen('screen-game');
    }
    S.mySeat = view.you;
    render(view);
  });
  net.bye.onMessage((data) => {
    toast(['byeFull', 'byeRunning'].includes(data?.code) ? t(data.code) : esc(data?.reason || t('byeDefault')), 5000);
    sessionStorage.removeItem(`orlan-joined-${code}`);
    goMenu(false);
  });
  net.chat.onMessage((data) => showReaction(data));
  net.onLeave((peerId) => {
    setNetStatus();
    if (peerId === S.hostPeer) toast(t('hostLost'), 6000);
  });
  net.onError((err) => { if (err.code === 'relay-failed') setNetStatus(t('relayFail')); });

  setupInviteUI(code);
  renderLobby();
  showScreen('screen-lobby');
  setNetStatus();
  S.findTimer = setTimeout(() => {
    if (S?.mode === 'guest' && !S.hostPeer) $('#lobby-hint').textContent = t('notFound');
  }, 15000);
}

// ───────── Lobby-Oberfläche ─────────
function setupInviteUI(code) {
  $('#lobby-code').textContent = code;
  const url = inviteUrl(code);
  $('#invite-link').value = url;
  $('#qr-holder').hidden = true;
  $('#btn-qr').textContent = t('qrShow');
  $('#btn-share').hidden = !navigator.share;
}

function renderQR(holder, url) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  holder.innerHTML = `<div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: t('qrAlt') })}</div>
    <span class="small muted">${t('qrScan')}</span>`;
}

function renderLobby() {
  const isHost = S.mode === 'host';
  const L = isHost ? lobbyPayload() : S.lobby;
  const n = L?.numPlayers || 2;
  $$('[data-lobby-players]').forEach((b) => b.classList.toggle('active', Number(b.dataset.lobbyPlayers) === n));
  $('#lobby-players-toggle').setAttribute('aria-disabled', String(!isHost));
  const list = $('#seat-list');
  list.innerHTML = '';
  if (L) {
    for (let i = 0; i < n; i++) {
      const s = L.seats[i];
      const li = document.createElement('li');
      li.className = s ? 'filled' : '';
      const team = n === 4 ? `<span class="tag team${i % 2}">${t(i % 2 ? 'teamBlue' : 'teamRed')}</span>` : '';
      const me = (isHost && i === 0) || (!isHost && L.you === i);
      const label = s ? `${esc(s.name)}${me && s.name !== t('you') ? ` <span class="muted small">(${t('youTag')})</span>` : ''}${i === 0 && s.name !== t('hostName') ? ` <span class="muted small">· ${t('hostTag')}</span>` : ''}${s.away ? ` <span class="muted small">· ${t('disconnected')}</span>` : ''}`
        : `<span class="muted">${t('freeSeat')}</span>`;
      li.innerHTML = `<span class="avatar ${n === 4 && i % 2 ? 'team1' : ''}">${s ? esc(s.name[0].toUpperCase()) : '?'}</span><span class="who">${label}</span>${team}`;
      if (isHost && n === 4 && i >= 1 && i < n - 1) {
        const b = document.createElement('button');
        b.className = 'btn btn-ghost btn-small'; b.textContent = '⇅'; b.title = t('swapTitle');
        b.setAttribute('aria-label', t('swapAria'));
        b.addEventListener('click', () => {
          [S.seats[i], S.seats[i + 1]] = [S.seats[i + 1], S.seats[i]];
          broadcastLobby();
        });
        li.append(b);
      }
      list.append(li);
    }
  }
  $('#btn-start').hidden = !isHost;
  const hint = $('#lobby-hint');
  if (isHost) {
    hint.textContent = t(`hint${n}`);
  }
  else if (!L) hint.textContent = t('lobbyConnecting');
  else hint.textContent = t('lobbyWaitHost');
}

function initLobby() {
  $$('[data-lobby-players]').forEach((b) => b.addEventListener('click', () => {
    if (S?.mode !== 'host' || S.started) return;
    const n = Number(b.dataset.lobbyPlayers);
    // Gäste lückenlos auf die Plätze 2 … n rücken
    const guests = S.seats.slice(1).filter(Boolean);
    if (guests.length > n - 1) {
      toast(t('tooMany', { n: guests.length + 1 }));
      return;
    }
    S.seats = [S.seats[0], ...guests, null, null, null].slice(0, 4);
    S.numPlayers = n;
    prefs.players = n; savePrefs();
    broadcastLobby();
  }));
  $('#btn-start').addEventListener('click', () => { if (S?.mode === 'host' && !S.started) startHostGame(); });
  $('#btn-lobby-leave').addEventListener('click', () => goMenu(true));
  $('#btn-copy').addEventListener('click', async () => {
    const v = $('#invite-link').value;
    try { await navigator.clipboard.writeText(v); toast(t('copied')); }
    catch { $('#invite-link').select(); document.execCommand('copy'); toast(t('copied')); }
  });
  $('#btn-share').addEventListener('click', () => {
    navigator.share({ title: t('shareTitle'), text: t('shareText'), url: $('#invite-link').value }).catch(() => {});
  });
  $('#btn-qr').addEventListener('click', () => {
    const h = $('#qr-holder');
    h.hidden = !h.hidden;
    $('#btn-qr').textContent = t(h.hidden ? 'qrShow' : 'qrHide');
    if (!h.hidden) renderQR(h, $('#invite-link').value);
  });
  $('#btn-invite-ingame').addEventListener('click', () => {
    renderQR($('#qr-ingame'), inviteUrl(S.code));
    $('#dlg-invite').showModal();
  });
}

// ───────── Spieltisch-Darstellung ─────────
const posOf = (view, seat) => {
  const rel = (seat - view.you + view.numPlayers) % view.numPlayers;
  if (view.numPlayers === 2) return rel === 0 ? 'bottom' : 'top';
  if (view.numPlayers === 3) return ['bottom', 'left', 'right'][rel];
  return ['bottom', 'left', 'top', 'right'][rel];
};
const teamOfView = (view, seat) => (view.numPlayers === 4 ? seat % 2 : seat);
const nameOf = (view, seat) => view.players[seat]?.name || '?';

function teamLabel(view, team) {
  if (view.numPlayers === 4) {
    const mine = teamOfView(view, view.you) === team;
    const pair = { a: esc(nameOf(view, team)), b: esc(nameOf(view, team + 2)) };
    return t(mine ? 'teamYours' : 'teamPair', pair);
  }
  if (team !== view.you) return esc(nameOf(view, team));
  return isDefaultName(nameOf(view, team)) ? t('you') : `${esc(nameOf(view, team))} (${t('youTag')})`;
}

function plateHTML(view, seat) {
  const p = view.players[seat];
  const team = view.numPlayers === 4 && seat % 2 ? 'team1' : '';
  const bot = p.kind === 'bot';
  const away = S.mode === 'host' && S.seats?.[seat]?.away;
  return `<span class="avatar ${team} ${bot ? 'bot' : ''}" style="position:relative">${esc(p.name[0].toUpperCase())}</span>
    <span><span class="name">${esc(p.name)}</span>${view.dealer === seat ? `<span class="dealer" title="${t('dealer')}">${t('dealerShort')}</span>` : ''}<br>
    <span class="meta" title="${t('collectedTitle')}">${t('collected', { n: view.pileCounts[seat] })}</span>${away ? ` <span class="away">· ${t('disconnected')}</span>` : ''}</span>`;
}

function captureRects() {
  const r = { ground: {}, hand: {}, plates: {}, deck: $('#deck').getBoundingClientRect() };
  $$('#ground .card').forEach((c) => { r.ground[c.dataset.id] = c.getBoundingClientRect(); });
  $$('#hand .card').forEach((c) => { r.hand[c.dataset.id] = c.getBoundingClientRect(); });
  return r;
}

function render(view) {
  const prev = ui.prevView;
  const rects = captureRects();
  S.view = view;
  const n = view.numPlayers;

  // Neue Runde → Verlauf trennen
  if (ui.logRound !== view.roundNo) {
    ui.logRound = view.roundNo;
    addLog(t('logRound', { n: view.roundNo, name: esc(nameOf(view, view.dealer)) }), true);
    if (prev) ui.lastMoveId = null;
  }

  $('#table').classList.toggle('two-players', n === 2);
  $('#table').classList.toggle('three-players', n === 3);
  $('#round-info').innerHTML = `${t('infoRound', { n: view.roundNo })} · ${t('infoDeal', { n: view.dealNo })} · ${view.phase === 'playing' ? `<strong>${view.current === view.you ? t('yourTurn') : t('theirTurn', { name: esc(nameOf(view, view.current)) })}</strong>` : t('roundEndShort')}`;

  // Sitze
  for (const pos of ['top', 'left', 'right']) $(`#seat-${pos}`).innerHTML = '';
  for (let seat = 0; seat < n; seat++) {
    if (seat === view.you) continue;
    const box = $(`#seat-${posOf(view, seat)}`);
    box.dataset.seat = seat;
    const plate = document.createElement('div');
    plate.className = `nameplate${view.phase === 'playing' && view.current === seat ? ' turn' : ''}`;
    plate.dataset.seat = seat;
    plate.innerHTML = plateHTML(view, seat);
    const hand = document.createElement('div');
    hand.className = 'opp-hand';
    for (let i = 0; i < view.handCounts[seat]; i++) hand.append(backEl());
    box.append(plate, hand);
  }
  const mePlate = $('#me-plate');
  mePlate.dataset.seat = view.you;
  mePlate.className = `nameplate${view.phase === 'playing' && view.current === view.you ? ' turn' : ''}`;
  mePlate.innerHTML = plateHTML(view, view.you);

  // Stapel
  const deck = $('#deck');
  deck.innerHTML = '';
  deck.classList.toggle('empty', view.deckCount === 0);
  const layers = Math.min(5, Math.ceil(view.deckCount / 8));
  for (let i = 0; i < layers; i++) {
    const b = backEl();
    b.style.transform = `translate(${-i * 1.5}px, ${-i * 1.5}px)`;
    deck.append(b);
  }
  if (view.deckCount) deck.insertAdjacentHTML('beforeend', `<span class="count">${view.deckCount}</span>`);

  // Auswahl prüfen
  if (ui.sel && (!view.hand.includes(ui.sel) || view.phase !== 'playing' || view.current !== view.you)) { ui.sel = null; ui.take = []; }
  ui.take = ui.take.filter((c) => view.ground.includes(c));
  preselectForced(view);

  renderGround(view);
  renderHand(view);
  renderScore(view);

  // Animation & Verlauf des letzten Zuges
  const lm = view.lastMove;
  if (lm && lm.id !== ui.lastMoveId) {
    const incremental = prev && prev.roundNo === view.roundNo && lm.id === (prev.moveNo || 0) + 1;
    logMove(view, lm);
    if (incremental) animateMove(view, lm, rects);
    if (lm.newDeal && incremental) {
      $$('#hand .card').forEach((c, i) => { c.classList.add('deal-in'); c.style.setProperty('--i', i); });
      addLog(t('logNewDeal', { n: view.dealNo }), true);
    }
  } else if (!prev || prev.roundNo !== view.roundNo) {
    $$('#hand .card').forEach((c, i) => { c.classList.add('deal-in'); c.style.setProperty('--i', i); });
    $$('#ground .card').forEach((c, i) => { c.classList.add('deal-in'); c.style.setProperty('--i', i + 4); });
  }
  ui.lastMoveId = lm ? lm.id : null;
  ui.prevView = view;
  scheduleAutoPlay(view);

  // Rundenende
  if ((view.phase === 'roundEnd' || view.phase === 'gameOver')) {
    const key = `${view.roundNo}-${view.phase}`;
    if (ui.shownResult !== key) {
      ui.shownResult = key;
      const session = S;
      setTimeout(() => { if (S && S === session) showRoundResult(S.view); }, prev ? 1500 : 200);
    }
  } else if ($('#dlg-round').open) {
    $('#dlg-round').close();
  }
}

function renderGround(view) {
  const g = $('#ground');
  g.innerHTML = '';
  g.classList.toggle('empty', view.ground.length === 0);
  const opts = ui.sel ? E.captureOptions(ui.sel, view.ground) : [];
  const cand = new Set(opts.flat());
  g.classList.toggle('choosing', opts.length > 1);
  for (const id of view.ground) {
    const c = cardEl(id);
    if (ui.sel && opts.length) {
      if (ui.take.includes(id)) c.classList.add('picked');
      else if (cand.has(id)) c.classList.add('candidate');
      else c.classList.add('dim');
    }
    c.addEventListener('click', () => onGroundClick(id));
    c.addEventListener('dblclick', (e) => { e.preventDefault(); confirmGround(id); });
    g.append(c);
  }
}

function myTurn(view) {
  return view.phase === 'playing' && view.current === view.you && !(S.mode === 'guest' && S.pending);
}

/** Ordnet die Handkarten festen Plätzen zu. Neue Karten füllen freie Plätze von links. */
function syncSlots(hand) {
  let slots = (ui.slots || []).map((c) => (c && hand.includes(c) ? c : null));
  if (slots.every((c) => c === null)) slots = [];
  for (const c of hand) {
    if (slots.includes(c)) continue;
    const free = slots.indexOf(null);
    if (free >= 0) slots[free] = c; else slots.push(c);
  }
  while (slots.length < E.HAND_SIZE) slots.push(null);
  ui.slots = slots;
}

function renderHand(view) {
  const h = $('#hand');
  h.innerHTML = '';
  const active = myTurn(view);
  h.classList.toggle('active', active);
  const anyCapture = view.hand.some((c) => E.captureOptions(c, view.ground).length);
  // Feste Plätze: gespielte Karten hinterlassen eine Lücke, nichts rutscht nach
  syncSlots(view.hand);
  ui.slots.forEach((id, i) => {
    if (!id) {
      const gap = document.createElement('div');
      gap.className = 'card slot-empty';
      gap.setAttribute('aria-hidden', 'true');
      h.append(gap);
      return;
    }
    const c = cardEl(id);
    if (active && E.captureOptions(id, view.ground).length) c.classList.add('can-take');
    if (ui.sel === id) c.classList.add('selected');
    c.title = t('keyTitle', { n: i + 1 });
    c.addEventListener('click', () => onHandClick(id));
    c.addEventListener('dblclick', (e) => { e.preventDefault(); confirmCard(id); });
    h.append(c);
  });
  updateActionBar(view, anyCapture);
}

function updateActionBar(view, anyCapture = view.hand.some((c) => E.captureOptions(c, view.ground).length)) {
  const btn = $('#btn-play');
  const hint = $('#hint');
  btn.disabled = true;
  btn.textContent = t('play');
  if (view.phase !== 'playing') { hint.textContent = ''; btn.style.visibility = 'hidden'; return; }
  btn.style.visibility = '';
  if (view.current !== view.you) {
    hint.innerHTML = t('thinking', { name: esc(nameOf(view, view.current)) });
    btn.style.visibility = 'hidden';
    return;
  }
  if (S.mode === 'guest' && S.pending) { hint.textContent = t('sending'); return; }
  if (forcedLastMove(view)) {
    const m = forcedLastMove(view);
    hint.innerHTML = m.take.length
      ? t('lastTake', { card: cardText(m.card), take: m.take.map(cardText).join(' ') })
      : t('lastDiscard', { card: cardText(m.card) });
    btn.style.visibility = 'hidden';
    return;
  }
  if (!ui.sel) {
    hint.innerHTML = anyCapture
      ? t('hintChoose')
      : t('hintNoCapture');
    return;
  }
  const opts = E.captureOptions(ui.sel, view.ground);
  if (!opts.length) {
    if (!canDiscard(view, ui.sel)) { hint.textContent = t('hintMustCapture'); return; }
    hint.innerHTML = t('hintDiscard', { card: cardText(ui.sel) });
    btn.textContent = t('discard');
    btn.disabled = false;
    return;
  }
  const chosen = opts.find((o) => sameSet(o, ui.take));
  if (chosen) {
    hint.innerHTML = t('hintConfirmTake', { card: cardText(ui.sel), take: chosen.map(cardText).join(' ') });
    btn.textContent = t('collect');
    btn.disabled = false;
    return;
  }
  // Mehrere Möglichkeiten: Karten in der Mitte wählen
  if (E.isNumber(ui.sel)) {
    const sum = E.valueOf(ui.sel) + ui.take.reduce((n, c) => n + E.valueOf(c), 0);
    const parts = [ui.sel, ...ui.take].map((c) => E.valueOf(c)).join(' + ');
    hint.innerHTML = !ui.take.length
      ? t('hintSum', { card: cardText(ui.sel) })
      : `<span class="sum" dir="ltr">${parts} = ${sum}</span> ${t('hintMore')}`;
  } else {
    hint.innerHTML = t('hintWhich', { card: cardText(ui.sel) });
  }
  btn.style.visibility = 'hidden';
}

/**
 * Letzte Handkarte ohne Wahlmöglichkeit: Sie nimmt genau eine Kombination oder gar nichts.
 * Dann gibt es nur einen Zug, und der wird automatisch ausgeführt.
 */
/** Legale Züge des eigenen Spielers, berechnet aus der Sicht. */
function myMoves(view) {
  return E.legalMoves({ hands: { [view.you]: view.hand }, ground: view.ground }, view.you);
}
const canDiscard = (view, id) => myMoves(view).some((m) => m.card === id && !m.take.length);

/** Ist nur eine Handkarte spielbar und hat sie mehrere Möglichkeiten, wird sie vorgewählt (einmal pro Zug). */
function preselectForced(view) {
  if (!myTurn(view) || ui.sel || (S.mode === 'guest' && S.pending)) return;
  const key = `${view.roundNo}-${view.moveNo}`;
  if (ui.preselKey === key) return;
  const playable = [...new Set(myMoves(view).map((m) => m.card))];
  if (playable.length !== 1 || E.captureOptions(playable[0], view.ground).length < 2) return;
  ui.preselKey = key;
  ui.sel = playable[0];
  ui.take = [];
}

function forcedLastMove(view) {
  if (!myTurn(view) || view.hand.length !== 1) return null;
  const card = view.hand[0];
  const opts = E.captureOptions(card, view.ground);
  if (opts.length > 1) return null;
  return { card, take: opts[0] ? opts[0].slice() : [] };
}

function scheduleAutoPlay(view) {
  clearTimeout(ui.autoTimer);
  const move = forcedLastMove(view);
  if (!move) return;
  const key = `${view.roundNo}-${view.moveNo}`;
  ui.autoTimer = setTimeout(() => {
    const now = S?.view;
    if (!now || `${now.roundNo}-${now.moveNo}` !== key || !forcedLastMove(now)) return;
    ui.sel = null; ui.take = [];
    submitMove(move);
  }, 1100);
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const DOUBLE_MS = 500;

/** Zwei Klicks/Taps auf dasselbe Ziel kurz hintereinander? (für Touch; Maus meldet zusätzlich dblclick) */
function isDoubleTap(key) {
  const now = Date.now();
  const dbl = ui.lastTap && ui.lastTap.key === key && now - ui.lastTap.t < DOUBLE_MS;
  ui.lastTap = dbl ? null : { key, t: now };
  return dbl;
}

function canAct(view, id) {
  if (!myTurn(view) || (S.mode === 'guest' && S.pending)) {
    $(`#hand .card[data-id="${id}"]`)?.classList.add('shake');
    return false;
  }
  return true;
}

/** Klick auf eine Handkarte: auswählen und zeigen, was sie nehmen würde. Doppelklick führt aus. */
function onHandClick(id) {
  const view = S.view;
  if (!canAct(view, id)) return;
  if (isDoubleTap(`h:${id}`)) { confirmCard(id); return; }
  if (ui.sel === id) { ui.sel = null; ui.take = []; }
  else selectCard(view, id);
  renderGround(view);
  renderHand(view);
}

function selectCard(view, id) {
  const opts = E.captureOptions(id, view.ground);
  ui.sel = id;
  ui.take = opts.length === 1 ? opts[0].slice() : [];
}

/** Doppelklick auf eine Handkarte: einsammeln (eindeutig oder bereits gewählt) bzw. ablegen. */
function confirmCard(id) {
  const view = S?.view;
  if (!view || !view.hand.includes(id) || !canAct(view, id)) return;
  const opts = E.captureOptions(id, view.ground);
  if (opts.length === 1) { finishMove({ card: id, take: opts[0].slice() }); return; }
  if (!opts.length) {
    if (canDiscard(view, id)) { finishMove({ card: id, take: [] }); return; }
    ui.sel = id; ui.take = [];
  } else {
    const chosen = ui.sel === id && opts.find((o) => sameSet(o, ui.take));
    if (chosen) { finishMove({ card: id, take: chosen.slice() }); return; }
    if (ui.sel !== id) selectCard(view, id);
  }
  renderGround(view);
  renderHand(view);
}

function finishMove(move) {
  ui.sel = null; ui.take = []; ui.lastTap = null;
  submitMove(move);
}

/** Auswahl in der Mitte um eine Karte ändern; ist das Ergebnis eindeutig, wird es vervollständigt. */
function pickGround(view, id, toggle) {
  const opts = E.captureOptions(ui.sel, view.ground);
  if (!opts.some((o) => o.includes(id))) return false;
  let picks = ui.take.includes(id) ? (toggle ? ui.take.filter((x) => x !== id) : ui.take.slice()) : [...ui.take, id];
  const fits = (o) => picks.every((x) => o.includes(x));
  if (!opts.some(fits)) picks = [id]; // passt nicht zur bisherigen Auswahl: neu beginnen
  const matching = opts.filter(fits);
  ui.take = picks.length && matching.length === 1 ? matching[0].slice() : picks;
  return true;
}

/** Klick in der Mitte: Karten für die Handkarte wählen. Doppelklick sammelt ein. */
function onGroundClick(id) {
  const view = S.view;
  if (!ui.sel || !myTurn(view)) return;
  if (isDoubleTap(`g:${id}`)) { confirmGround(id); return; }
  if (!pickGround(view, id, true)) return;
  renderGround(view);
  updateActionBar(view);
}

function confirmGround(id) {
  const view = S?.view;
  if (!view || !ui.sel || !myTurn(view) || !view.ground.includes(id)) return;
  if (!pickGround(view, id, false)) return;
  const opts = E.captureOptions(ui.sel, view.ground);
  const chosen = opts.find((o) => sameSet(o, ui.take));
  if (chosen) { finishMove({ card: ui.sel, take: chosen.slice() }); return; }
  renderGround(view);
  updateActionBar(view);
}

function playSelected() {
  const view = S.view;
  if (!ui.sel || !myTurn(view)) return;
  const opts = E.captureOptions(ui.sel, view.ground);
  const move = { card: ui.sel, take: opts.length ? ui.take.slice() : [] };
  ui.sel = null; ui.take = [];
  submitMove(move);
}

function renderScore(view) {
  const box = $('#scoreboard');
  const teams = view.numPlayers === 4 ? 2 : view.numPlayers;
  const myTeam = teamOfView(view, view.you);
  box.innerHTML = '';
  for (let tm = 0; tm < teams; tm++) {
    const st = view.stats[tm];
    const row = document.createElement('div');
    row.className = `team-row${tm === myTeam ? ' mine' : ''}`;
    row.innerHTML = `<div class="top"><span class="tname">${teamLabel(view, tm)}</span><span class="pts">${view.scores[tm]}</span></div>
      <div class="bar"><i style="width:${Math.min(100, (view.scores[tm] / E.TARGET_SCORE) * 100)}%"></i></div>
      <div class="stats"><span title="${t('collectedTitle')}">🂠 ${st.cards}</span><span title="${t('clubsTitle')}">♣ ${st.clubs}</span>
      <span class="${st.twoClubs ? 'on' : ''}" title="${t('twoClubs')}">2♣ ${st.twoClubs ? '✓' : '–'}</span>
      <span class="${st.tenDiamonds ? 'on' : ''}" title="${t('tenDiamonds')}">10♦ ${st.tenDiamonds ? '✓' : '–'}</span></div>`;
    box.append(row);
  }
}

// ───────── Verlauf & Animation ─────────
function addLog(html, sys = false) {
  const li = document.createElement('li');
  if (sys) li.className = 'sys';
  li.innerHTML = html;
  $('#log').prepend(li);
  while ($('#log').children.length > 80) $('#log').lastChild.remove();
}

function moveText(view, lm) {
  const me = lm.seat === view.you;
  const p = { name: esc(nameOf(view, lm.seat)), card: cardText(lm.card), take: lm.take.map(cardText).join(' ') };
  if (!lm.take.length) return t(me ? 'logDiscardMe' : 'logDiscard', p);
  return t(me ? 'logTakeMe' : 'logTake', p);
}

function logMove(view, lm) {
  addLog(moveText(view, lm));
  const cap = $('#caption');
  cap.innerHTML = moveText(view, lm);
  cap.classList.add('show');
  clearTimeout(ui.capTimer);
  ui.capTimer = setTimeout(() => cap.classList.remove('show'), 2600);
}

function plateRect(seat) {
  const el = $(`.nameplate[data-seat="${seat}"]`);
  return el ? el.getBoundingClientRect() : null;
}

function flyCard(id, from, size) {
  const c = id ? cardEl(id) : backEl();
  c.style.setProperty('--cw', `${size.width}px`);
  c.style.left = `${from.left}px`;
  c.style.top = `${from.top}px`;
  $('#fly-layer').append(c);
  return c;
}

async function animateMove(view, lm, rects) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groundCards = $$('#ground .card');
  const sample = groundCards[0] || $('#hand .card');
  const size = sample ? sample.getBoundingClientRect() : { width: 70, height: 98 };
  const origin = (lm.seat === view.you && rects.hand[lm.card]) || plateRect(lm.seat);
  if (!origin) return;

  if (!lm.take.length) {
    const el = $(`#ground .card[data-id="${lm.card}"]`);
    if (!el) return;
    const to = el.getBoundingClientRect();
    el.animate([
      { transform: `translate(${origin.left - to.left}px, ${origin.top - to.top}px) rotate(-10deg) scale(.9)`, opacity: .6 },
      { transform: 'none', opacity: 1 },
    ], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' });
    return;
  }

  // Einsammeln: Karte fliegt zur Mitte, dann alles zum Stapel des Spielers
  const firstTarget = rects.ground[lm.take[0]] || $('#ground').getBoundingClientRect();
  const played = flyCard(lm.card, origin, size);
  const taken = lm.take.map((id) => (rects.ground[id] ? flyCard(id, rects.ground[id], size) : null)).filter(Boolean);
  taken.forEach((t) => t.animate([{ boxShadow: '0 0 0 3px #1f6fd1, 0 10px 24px rgba(31,111,209,.35)' }, { boxShadow: '0 0 0 3px #1f6fd1, 0 10px 24px rgba(31,111,209,.35)' }], { duration: 900, fill: 'forwards' }));
  const dx = firstTarget.left - origin.left + size.width * 0.35;
  const dy = firstTarget.top - origin.top - size.height * 0.15;
  await played.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) rotate(8deg)` }],
    { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished.catch(() => {});
  const all = [played, ...taken];
  const points = all.filter((c) => E.POINT_CARDS.includes(c.dataset.id));
  if (points.length) {
    await Promise.all(points.map((c) => celebratePointCard(c, c === played ? `translate(${dx}px, ${dy}px) rotate(8deg)` : '')));
  } else {
    await sleep(420);
  }
  const dest = plateRect(lm.seat) || origin;
  await Promise.all(all.map((c, i) => {
    const r = c.getBoundingClientRect();
    const tx = dest.left + dest.width / 2 - (r.left + r.width / 2);
    const ty = dest.top + dest.height / 2 - (r.top + r.height / 2);
    const base = c === played ? `translate(${dx}px, ${dy}px) rotate(8deg)` : '';
    return c.animate([{ transform: base || 'none', opacity: 1 }, { transform: `${base} translate(${tx}px, ${ty}px) scale(.35)`, opacity: 0.2 }],
      { duration: 520, delay: i * 40, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' }).finished.catch(() => {});
  }));
  all.forEach((c) => c.remove());
}

/** Kurzer Auftritt für Kreuz 2 und Karo 10: Karte hebt sich golden ab, „+1“ steigt auf. */
async function celebratePointCard(card, base) {
  const r = card.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  card.style.zIndex = '2';
  const pop = document.createElement('div');
  pop.className = 'point-pop';
  pop.style.left = `${cx}px`;
  pop.style.top = `${r.top}px`;
  pop.innerHTML = `<b>+1</b><span>${cardText(card.dataset.id)}</span>`;
  const burst = document.createElement('div');
  burst.className = 'point-burst';
  burst.style.left = `${cx}px`;
  burst.style.top = `${cy}px`;
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('i');
    s.style.setProperty('--a', `${i * 30}deg`);
    s.style.setProperty('--d', `${r.width * (0.75 + (i % 3) * 0.18)}px`);
    burst.append(s);
  }
  $('#fly-layer').append(burst, pop);
  const glow = '0 0 0 3px #f2b705, 0 0 28px 8px rgba(242,183,5,.65)';
  await card.animate([
    { transform: base || 'none', boxShadow: '0 0 0 0 rgba(242,183,5,0)' },
    { transform: `${base} scale(1.3)`, boxShadow: glow, offset: 0.3 },
    { transform: `${base} scale(1.3)`, boxShadow: glow, offset: 0.8 },
    { transform: base || 'none', boxShadow: glow },
  ], { duration: 1000, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished.catch(() => {});
  setTimeout(() => { pop.remove(); burst.remove(); }, 900);
}

// ───────── Reaktionen ─────────
function sendReaction(e) {
  if (!S?.view) return;
  const data = { seat: S.view.you, e };
  showReaction(data);
  if (S.net) S.net.chat.send(data);
}

function showReaction(data) {
  const allowed = ['👍', '😄', '😮', '🔥'];
  if (!data || !allowed.includes(data.e)) return;
  const plate = $(`.nameplate[data-seat="${Number(data.seat)}"]`);
  if (!plate) return;
  const b = document.createElement('span');
  b.className = 'bubble';
  b.textContent = data.e;
  plate.append(b);
  setTimeout(() => b.remove(), 2300);
}

// ───────── Rundenergebnis ─────────
function showRoundResult(view) {
  const rr = view.roundResult;
  if (!rr || !(view.phase === 'roundEnd' || view.phase === 'gameOver')) return;
  const teams = rr.stats.length;
  const myTeam = teamOfView(view, view.you);
  const canControl = S.mode !== 'guest';
  const over = view.phase === 'gameOver';
  let html = `<h2>${over ? t('gameOver') : t('roundOver', { n: view.roundNo })}</h2>`;
  if (over) {
    const won = rr.winner === myTeam;
    html += `<div class="winner-banner"><span class="trophy">${won ? '🏆' : '🃏'}</span>${won ? t(view.numPlayers === 4 ? 'wonTeam' : 'wonMe') : t(view.numPlayers === 4 ? 'winsTeam' : 'winsOne', { name: teamLabel(view, rr.winner) })}</div>`;
  }
  if (rr.leftover.length && rr.leftoverTo !== null) {
    html += `<p class="muted small">${t('leftover', { n: rr.leftover.length, name: esc(nameOf(view, rr.leftoverTo)) })}</p>`;
  }
  html += `<table class="result-table"><tr><th></th><th>${t('thCards')}</th><th>♣</th><th>2♣</th><th>10♦</th><th>${t('thRound')}</th><th>${t('thTotal')}</th></tr>`;
  for (let tm = 0; tm < teams; tm++) {
    const s = rr.stats[tm];
    html += `<tr class="${tm === myTeam ? 'mine' : ''}"><td>${teamLabel(view, tm)}</td><td>${s.cards}</td><td>${s.clubs}</td><td>${s.twoClubs ? '✓' : ''}</td><td>${s.tenDiamonds ? '✓' : ''}</td>
      <td>+${rr.points[tm].total}</td><td class="big">${rr.scores[tm]}</td></tr>`;
  }
  html += '</table>';
  const details = rr.points.map((p, tm) => (p.items.length ? `<div class="small"><strong>${teamLabel(view, tm)}:</strong> ${p.items.map((k) => (hasText(`pt.${k}`) ? t(`pt.${k}`) : esc(k))).join(', ')}</div>` : '')).join('');
  if (details) html += `<div class="muted" style="margin-bottom:1rem">${details}</div>`;
  html += '<div class="actions">';
  if (canControl) {
    html += `<button class="btn btn-ghost" id="rr-menu">${t('toMenu')}</button><button class="btn btn-gold" id="rr-next">${t(over ? 'newGame' : 'nextRound')}</button>`;
  } else {
    html += `<span class="muted small" style="align-self:center">${t('waitHost')}</span><button class="btn btn-ghost" id="rr-close">${t('viewTable')}</button>`;
  }
  html += '</div>';
  $('#round-body').innerHTML = html;
  const dlg = $('#dlg-round');
  if (!dlg.open) dlg.showModal();
  $('#rr-next')?.addEventListener('click', controlNextRound);
  $('#rr-menu')?.addEventListener('click', () => { dlg.close(); goMenu(true); });
  $('#rr-close')?.addEventListener('click', () => dlg.close());
  if (over && rr.winner === myTeam) confetti();
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#c8102e', '#f2b705', '#1f6fd1', '#5aa9e6', '#ffffff'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = `${Math.random() * 100}vw`;
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = `${2 + Math.random() * 2.5}s`;
    c.style.animationDelay = `${Math.random() * 0.8}s`;
    document.body.append(c);
    setTimeout(() => c.remove(), 5500);
  }
}

// ───────── Navigation ─────────
function leaveSession() {
  clearTimeout(ui.autoTimer);
  if (!S) return;
  clearTimeout(S.botTimer);
  clearTimeout(S.findTimer);
  if (S.net) S.net.leave();
  S = null;
}

function goMenu(confirmLeave) {
  if (confirmLeave && S && S.mode !== 'local' && !confirm(t('confirmLeave'))) return;
  if (S?.mode === 'host') sessionStorage.removeItem(`orlan-host-${S.code}`);
  if (S?.mode === 'guest') sessionStorage.removeItem(`orlan-joined-${S.code}`);
  leaveSession();
  $$('dialog[open]').forEach((d) => d.close());
  history.replaceState(null, '', location.pathname);
  showInvite(null);
  showScreen('screen-menu');
}

function initGlobal() {
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => $(`#dlg-${b.dataset.open}`).showModal()));
  $$('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d && d.id !== 'dlg-round') d.close(); }));
  $('#btn-menu').addEventListener('click', () => $('#dlg-menu').showModal());
  $('#btn-quit').addEventListener('click', () => { $('#dlg-menu').close(); goMenu(true); });
  $('#btn-play').addEventListener('click', playSelected);
  $$('#reactions button').forEach((b) => b.addEventListener('click', () => sendReaction(b.dataset.emoji)));

  document.addEventListener('keydown', (e) => {
    if (!$('#screen-game').classList.contains('active') || document.querySelector('dialog[open]')) return;
    if (e.target.matches('input')) return;
    const view = S?.view;
    if (!view) return;
    if (/^[1-4]$/.test(e.key) && ui.slots?.[Number(e.key) - 1]) onHandClick(ui.slots[Number(e.key) - 1]);
    else if (e.key === 'Enter' && !$('#btn-play').disabled) playSelected();
    else if (e.key === 'Escape') { ui.sel = null; ui.take = []; renderGround(view); renderHand(view); }
  });

  window.addEventListener('hashchange', () => {
    const code = roomFromUrl();
    if (code && (!S || S.code !== code)) { showScreen('screen-menu'); showInvite(code); }
  });
}

function boot() {
  initLanguage();
  initMenu();
  initLobby();
  initGlobal();
  const code = roomFromUrl();
  if (code) {
    const saved = sessionStorage.getItem(`orlan-host-${code}`);
    if (saved) {
      try { hostTable(JSON.parse(saved)); return; } catch { sessionStorage.removeItem(`orlan-host-${code}`); }
    }
    if (sessionStorage.getItem(`orlan-joined-${code}`) && prefs.name) { joinTable(code); return; }
    showInvite(code);
    $('#player-name').focus();
  } else if (location.hash === '#solo' || location.hash === '#host') {
    // App-Verknüpfungen aus dem Manifest
    const target = location.hash;
    history.replaceState(null, '', location.pathname);
    if (target === '#solo') startSolo(); else hostTable();
  }
}

// ───────── PWA: Installation & Offline ─────────
function initPwa() {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch((e) => console.warn('Service Worker:', e));
  }
  const btn = $('#btn-install');
  const ua = navigator.userAgent;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(ua);
  const isMacSafari = /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|Firefox/.test(ua) && !isIos;
  // Beschriftung so, wie das Gerät es selbst nennt
  const platform = isIos ? 'ios' : isAndroid ? 'android' : isMacSafari ? 'mac' : 'desktop';
  const LABEL = { ios: 'installIos', android: 'installAndroid', mac: 'install', desktop: 'install' };
  const HOW = { ios: 'iosHtml', android: 'androidHtml', mac: 'macHtml', desktop: 'desktopHtml' };
  $('#install-label').setAttribute('data-i18n', LABEL[platform]);
  $('#install-how').setAttribute('data-i18n-html', HOW[platform]);
  applyStatic();
  let deferred = null;
  const show = (on) => { btn.hidden = !on || standalone; };
  // Handy und Safari auf dem Mac: immer anbieten (notfalls mit Anleitung); sonst nur, wenn der Browser es kann
  show(isIos || isAndroid || isMacSafari);
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    show(true);
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    btn.hidden = true;
    toast(t('installed'));
  });
  btn.addEventListener('click', async () => {
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === 'accepted') btn.hidden = true;
      deferred = null;
    } else {
      $('#dlg-install').showModal();
    }
  });
  window.addEventListener('offline', () => toast(t('offline')));
}

const needsOnline = (fn) => (...args) => {
  if (!navigator.onLine) toast(t('offlineOnline'), 4500);
  return fn(...args);
};

initPwa();
boot();

// Für Tests in der Konsole
window.__orlan = { get session() { return S; }, engine: E, chooseMove, stateChanged: () => stateChanged() };
