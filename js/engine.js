// Orlan – Spielregeln (rein, ohne DOM). Der Zustand ist ein einfaches JSON-Objekt.
//
// Regeln laut Pluspedia, ergänzt um Festlegungen für Lücken im Artikel:
//  * 52 Karten, 2 oder 3 Spieler (jeder für sich) oder 4 Spieler in zwei Teams (gegenüber sitzend).
//  * Geber gibt jedem 4 Karten und legt 4 offen in die Mitte. Liegt dort ein Bube,
//    kommt er unter den Stapel und wird ersetzt.
//  * Sind alle Hände leer, gibt der Geber erneut je 4 Karten (nicht in die Mitte),
//    bis der Stapel aufgebraucht ist.
//  * Zahlkarte (As = 1): nimmt Zahlkarten aus der Mitte, so dass Handkarte + genommene
//    Karten genau 11 ergeben.  König nimmt einen König, Dame eine Dame,
//    Bube nimmt alle Zahlkarten und Buben aus der Mitte (aber keine Damen oder Könige).
//  * Kann man nichts einsammeln, legt man eine Karte in die Mitte.
//    (Festlegung: Wer mit einer Zahl- oder Bildkarte einsammeln kann, muss einsammeln.
//    Der Bube darf einsammeln, muss aber nicht – kann nur er etwas nehmen, darf man
//    stattdessen eine andere Karte ablegen.)
//  * Festlegung: Am Ende der Runde erhält, wer zuletzt eingesammelt hat, die Restkarten.
//  * Wertung pro Runde: meiste Karten +2, meiste Kreuz +1, Kreuz 2 +1, Karo 10 +1.
//    Bei Gleichstand gibt es den jeweiligen Punkt nicht.
//  * Gespielt wird bis 21 Punkte. Erreichen mehrere 21, gewinnt der höhere Stand;
//    bei Gleichstand wird weitergespielt.

export const SUITS = ['C', 'S', 'H', 'D']; // Kreuz, Pik, Herz, Karo
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const SUIT_SYMBOL = { C: '♣\uFE0E', S: '♠\uFE0E', H: '♥\uFE0E', D: '♦\uFE0E' };
export const SUIT_NAME = { C: 'Kreuz', S: 'Pik', H: 'Herz', D: 'Karo' };
export const RANK_NAME = { A: 'As', J: 'Bube', Q: 'Dame', K: 'König' };
export const TARGET_SCORE = 21;
export const HAND_SIZE = 4;
export const POINT_CARDS = ['2C', '10D']; // bringen beim Zählen je einen Extrapunkt

export const rankOf = (c) => c.slice(0, -1);
export const suitOf = (c) => c.slice(-1);
export const isNumber = (c) => !['J', 'Q', 'K'].includes(rankOf(c));
export const valueOf = (c) => {
  const r = rankOf(c);
  return r === 'A' ? 1 : Number(r);
};
export const SHORT_RANK = { A: 'A', J: 'B', Q: 'D', K: 'K' };
export const shortRank = (c) => SHORT_RANK[rankOf(c)] || rankOf(c);
export const cardLabel = (c) => `${shortRank(c)}${SUIT_SYMBOL[suitOf(c)]}`;
export const cardLongName = (c) => `${SUIT_NAME[suitOf(c)]} ${RANK_NAME[rankOf(c)] || rankOf(c)}`;

export function newDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push(r + s);
  return d;
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const teamOf = (state, seat) => (state.numPlayers === 4 ? seat % 2 : seat);
export const numTeams = (state) => (state.numPlayers === 4 ? 2 : state.numPlayers);

/** Alle möglichen Einsammel-Optionen einer Handkarte (Liste von Kartenlisten). */
export function captureOptions(card, ground) {
  const r = rankOf(card);
  if (r === 'K' || r === 'Q') {
    return ground.filter((g) => rankOf(g) === r).map((g) => [g]);
  }
  const nums = ground.filter(isNumber);
  if (r === 'J') {
    // Bube räumt alle Zahlkarten und alle Buben ab – Damen und Könige bleiben liegen
    const all = ground.filter((g) => isNumber(g) || rankOf(g) === 'J');
    return all.length ? [all] : [];
  }
  const need = 11 - valueOf(card);
  const out = [];
  const sorted = nums.slice().sort((a, b) => valueOf(b) - valueOf(a));
  const rec = (start, sum, pick) => {
    if (sum === need) { out.push(pick.slice()); return; }
    for (let i = start; i < sorted.length; i++) {
      const v = valueOf(sorted[i]);
      if (sum + v > need) continue;
      pick.push(sorted[i]);
      rec(i + 1, sum + v, pick);
      pick.pop();
      if (out.length > 200) return;
    }
  };
  rec(0, 0, []);
  return out;
}

export function playerCanCapture(state, seat) {
  return state.hands[seat].some((c) => captureOptions(c, state.ground).length > 0);
}

/** Alle legalen Züge des Spielers am Zug. */
export function legalMoves(state, seat = state.current) {
  const hand = state.hands[seat];
  const moves = [];
  for (const c of hand) {
    for (const take of captureOptions(c, state.ground)) moves.push({ card: c, take });
  }
  if (!moves.length) return hand.map((c) => ({ card: c, take: [] }));
  // Einsammeln ist Pflicht – außer wenn nur ein Bube etwas nehmen könnte
  if (moves.some((m) => rankOf(m.card) !== 'J')) return moves;
  const discards = hand.filter((c) => rankOf(c) !== 'J').map((c) => ({ card: c, take: [] }));
  return [...moves, ...discards];
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

export function isLegal(state, seat, move) {
  if (state.phase !== 'playing' || state.current !== seat) return false;
  return legalMoves(state, seat).some((m) => m.card === move.card && sameSet(m.take, move.take || []));
}

function dealInitial(state) {
  const n = state.numPlayers;
  for (let k = 0; k < HAND_SIZE; k++) {
    for (let i = 1; i <= n; i++) state.hands[(state.dealer + i) % n].push(state.deck.pop());
  }
  let guard = 0;
  while (state.ground.length < HAND_SIZE && guard++ < 100) {
    const c = state.deck.pop();
    if (rankOf(c) === 'J') state.deck.unshift(c); // Bube unter den Stapel
    else state.ground.push(c);
  }
}

function dealHands(state) {
  const n = state.numPlayers;
  for (let k = 0; k < HAND_SIZE; k++) {
    for (let i = 1; i <= n; i++) {
      if (state.deck.length) state.hands[(state.dealer + i) % n].push(state.deck.pop());
    }
  }
  state.dealNo++;
}

/** Erzeugt ein neues Spiel. players: [{name, kind:'human'|'bot'|'remote'}] */
export function createGame(players, opts = {}) {
  const numPlayers = players.length;
  const state = {
    v: 1,
    numPlayers,
    players: players.map((p, i) => ({ name: p.name, kind: p.kind, seat: i })),
    scores: Array(numPlayers === 4 ? 2 : numPlayers).fill(0),
    roundNo: 0,
    dealer: opts.dealer ?? Math.floor(Math.random() * numPlayers),
    history: [],
    phase: 'init',
  };
  startRound(state, true);
  return state;
}

export function startRound(state, first = false) {
  const n = state.numPlayers;
  if (!first) state.dealer = (state.dealer + 1) % n;
  state.roundNo++;
  state.deck = shuffle(newDeck());
  state.ground = [];
  state.hands = Array.from({ length: n }, () => []);
  state.piles = Array.from({ length: n }, () => []);
  state.lastCollector = null;
  state.lastMove = null;
  state.dealNo = 1;
  state.moveNo = 0;
  state.roundResult = null;
  dealInitial(state);
  state.current = (state.dealer + 1) % n;
  state.phase = 'playing';
  return state;
}

/** Wendet einen Zug an. Wirft bei illegalen Zügen. */
export function applyMove(state, seat, move) {
  if (!isLegal(state, seat, move)) throw new Error('Ungültiger Zug');
  const take = move.take || [];
  state.hands[seat] = state.hands[seat].filter((c) => c !== move.card);
  if (take.length) {
    state.ground = state.ground.filter((c) => !take.includes(c));
    state.piles[seat].push(move.card, ...take);
    state.lastCollector = seat;
  } else {
    state.ground.push(move.card);
  }
  state.moveNo++;
  state.lastMove = { seat, card: move.card, take: take.slice(), id: state.moveNo, newDeal: false, sweep: null };
  advance(state);
  return state;
}

function advance(state) {
  const n = state.numPlayers;
  if (state.hands.every((h) => h.length === 0)) {
    if (state.deck.length) {
      dealHands(state);
      state.lastMove.newDeal = true;
    } else {
      endRound(state);
      return;
    }
  }
  state.current = (state.current + 1) % n;
}

export function teamStats(state) {
  const t = numTeams(state);
  const stats = Array.from({ length: t }, () => ({ cards: 0, clubs: 0, twoClubs: false, tenDiamonds: false }));
  state.piles.forEach((pile, seat) => {
    const s = stats[teamOf(state, seat)];
    for (const c of pile) {
      s.cards++;
      if (suitOf(c) === 'C') s.clubs++;
      if (c === '2C') s.twoClubs = true;
      if (c === '10D') s.tenDiamonds = true;
    }
  });
  return stats;
}

function uniqueMax(arr) {
  const m = Math.max(...arr);
  const idx = arr.map((v, i) => (v === m ? i : -1)).filter((i) => i >= 0);
  return idx.length === 1 ? idx[0] : -1;
}

function endRound(state) {
  let leftover = [];
  if (state.ground.length) {
    leftover = state.ground.slice();
    if (state.lastCollector !== null) state.piles[state.lastCollector].push(...leftover);
    state.ground = [];
  }
  const stats = teamStats(state);
  const points = stats.map(() => ({ total: 0, items: [] }));
  const mc = uniqueMax(stats.map((s) => s.cards));
  if (mc >= 0) { points[mc].total += 2; points[mc].items.push('mostCards'); }
  const mk = uniqueMax(stats.map((s) => s.clubs));
  if (mk >= 0) { points[mk].total += 1; points[mk].items.push('mostClubs'); }
  stats.forEach((s, i) => {
    if (s.twoClubs) { points[i].total += 1; points[i].items.push('twoClubs'); }
    if (s.tenDiamonds) { points[i].total += 1; points[i].items.push('tenDiamonds'); }
  });
  points.forEach((p, i) => { p.total = Math.min(5, p.total); state.scores[i] += p.total; });

  const max = Math.max(...state.scores);
  let winner = null;
  if (max >= TARGET_SCORE) {
    const leaders = state.scores.map((s, i) => (s === max ? i : -1)).filter((i) => i >= 0);
    if (leaders.length === 1) winner = leaders[0];
  }
  state.roundResult = {
    stats, points, leftover, leftoverTo: state.lastCollector,
    scores: state.scores.slice(), winner,
  };
  state.history.push({ round: state.roundNo, points: points.map((p) => p.total) });
  state.phase = winner !== null ? 'gameOver' : 'roundEnd';
}

export function teamName(state, team, selfSeat = null) {
  if (state.numPlayers === 4) {
    const a = state.players[team].name;
    const b = state.players[team + 2].name;
    const mine = selfSeat !== null && teamOf(state, selfSeat) === team;
    return mine ? `Dein Team (${a} & ${b})` : `${a} & ${b}`;
  }
  return state.players[team].name;
}

/** Sicht eines Spielers: fremde Handkarten und der Stapel werden verborgen. */
export function viewFor(state, seat) {
  return {
    v: state.v,
    you: seat,
    numPlayers: state.numPlayers,
    players: state.players,
    scores: state.scores,
    roundNo: state.roundNo,
    dealer: state.dealer,
    current: state.current,
    phase: state.phase,
    ground: state.ground,
    hand: seat === null ? [] : state.hands[seat],
    handCounts: state.hands.map((h) => h.length),
    pileCounts: state.piles.map((p) => p.length),
    deckCount: state.deck.length,
    lastMove: state.lastMove,
    lastCollector: state.lastCollector,
    dealNo: state.dealNo,
    moveNo: state.moveNo,
    stats: teamStats(state),
    roundResult: state.roundResult,
    history: state.history,
  };
}
