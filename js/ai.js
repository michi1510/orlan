// Computergegner für Orlan.
import { legalMoves, captureOptions, newDeck, rankOf, suitOf, teamOf } from './engine.js';

const RANK_KEYS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

/** Wert eines Kartenstapels aus Sicht der Wertung. */
function cardsValue(cards) {
  let v = 0;
  for (const c of cards) {
    v += 1; // Kartenanzahl
    if (suitOf(c) === 'C') v += 0.6;
    if (c === '2C') v += 3;
    if (c === '10D') v += 3;
  }
  return v;
}

/** Erwarteter Wert, den ein Gegner aus dieser Mitte einsammeln könnte. */
function exposure(ground, unseen) {
  if (!ground.length || !unseen.length) return 0;
  const byRank = {};
  for (const c of unseen) byRank[rankOf(c)] = (byRank[rankOf(c)] || 0) + 1;
  let risk = 0;
  for (const r of RANK_KEYS) {
    const cnt = byRank[r];
    if (!cnt) continue;
    const probe = r + 'H'; // Farbe ist für die Einsammel-Regel egal
    let best = 0;
    for (const opt of captureOptions(probe, ground)) best = Math.max(best, cardsValue(opt) + 1);
    // Wahrscheinlichkeit, dass der nächste Gegner diese Karte hat (grob)
    risk += best * Math.min(1, (cnt * 4) / unseen.length);
  }
  return risk / 2.2;
}

export function chooseMove(state, seat, level = 'normal') {
  const moves = legalMoves(state, seat);
  if (level === 'easy' || moves.length === 1) {
    if (level === 'easy') {
      // Leicht: meistens zufällig, gelegentlich den größten Fang
      if (Math.random() < 0.3) return bestBy(moves, (m) => m.take.length);
      return moves[Math.floor(Math.random() * moves.length)];
    }
    return moves[0];
  }

  // Unbekannte Karten: alles, was nicht in eigener Hand, Mitte oder Stichen liegt
  const known = new Set([...state.hands[seat], ...state.ground, ...state.piles.flat()]);
  const unseen = newDeck().filter((c) => !known.has(c));
  const myTeam = teamOf(state, seat);
  const nextSeat = (seat + 1) % state.numPlayers;
  const nextIsFriend = teamOf(state, nextSeat) === myTeam;
  const lastDeal = state.deck.length === 0;
  const handLeft = state.hands.reduce((s, h) => s + h.length, 0);

  return bestBy(moves, (m) => {
    let score = 0;
    let after;
    if (m.take.length) {
      score += cardsValue([m.card, ...m.take]) + 2;
      after = state.ground.filter((c) => !m.take.includes(c));
    } else {
      // Ablegen: wertvolle Karten nicht hergeben
      score -= cardsValue([m.card]) * 0.8;
      // Bildkarten ohne Partner in der Mitte sind relativ sicher
      after = [...state.ground, m.card];
    }
    const risk = exposure(after, unseen);
    score -= nextIsFriend ? -risk * 0.3 : risk;
    // Am Ende: wer zuletzt einsammelt, bekommt den Rest
    if (lastDeal && handLeft <= state.numPlayers && m.take.length) score += cardsValue(after) * 0.5;
    // Bube möglichst für eine volle Mitte aufheben
    if (rankOf(m.card) === 'J' && m.take.length < 3 && !lastDeal) score -= 1.5;
    return score + Math.random() * 0.05;
  });
}

function bestBy(arr, f) {
  let best = arr[0];
  let bv = -Infinity;
  for (const x of arr) {
    const v = f(x);
    if (v > bv) { bv = v; best = x; }
  }
  return best;
}
