// Karten als DOM-Elemente. Farbsymbole und Bildkarten-Motive sind eingebettete
// SVG-Grafiken, damit sie auf jedem Gerät gleich aussehen (keine Emoji-/Schriftabhängigkeit).
import { rankOf, suitOf, SUIT_SYMBOL } from './engine.js';
import { rankShort as shortRank, cardName as cardLongName } from './i18n.js';

const SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="suit-H" viewBox="0 0 100 100"><path d="M50 90C20 66 4 49 4 30 4 15 16 5 29 5c10 0 17 6 21 14 4-8 11-14 21-14 13 0 25 10 25 25 0 19-16 36-46 60z"/></symbol>
  <symbol id="suit-D" viewBox="0 0 100 100"><path d="M50 2 86 50 50 98 14 50z"/></symbol>
  <symbol id="suit-S" viewBox="0 0 100 100"><path d="M50 3C40 22 6 39 6 62c0 14 11 23 23 23 9 0 15-4 18-9-1 10-5 16-13 21h32c-8-5-12-11-13-21 3 5 9 9 18 9 12 0 23-9 23-23C94 39 60 22 50 3z"/></symbol>
  <symbol id="suit-C" viewBox="0 0 100 100"><circle cx="50" cy="27" r="21"/><circle cx="26" cy="58" r="21"/><circle cx="74" cy="58" r="21"/><circle cx="50" cy="52" r="12"/><path d="M46 58c0 18-5 29-13 38h34c-8-9-13-20-13-38z"/></symbol>
  <symbol id="face-K" viewBox="0 0 100 100"><path d="M10 74 16 28l18 22 16-34 16 34 18-22 6 46z"/><rect x="10" y="78" width="80" height="11" rx="2"/><circle cx="16" cy="24" r="6"/><circle cx="50" cy="12" r="6"/><circle cx="84" cy="24" r="6"/><circle cx="50" cy="56" r="7" fill="#fbf8f0"/></symbol>
  <symbol id="face-Q" viewBox="0 0 100 100"><path d="M12 76c4-20 8-30 16-30 6 0 8 8 12 8 4 0 4-22 10-22s6 22 10 22c4 0 6-8 12-8 8 0 12 10 16 30z"/><rect x="12" y="79" width="76" height="10" rx="5"/><circle cx="28" cy="38" r="5"/><circle cx="50" cy="24" r="6"/><circle cx="72" cy="38" r="5"/><circle cx="50" cy="62" r="5" fill="#fbf8f0"/></symbol>
  <symbol id="face-J" viewBox="0 0 100 100"><path d="M50 6C37 24 37 44 50 62 63 44 63 24 50 6z"/><path d="M45 60C28 62 15 50 20 34c4 10 12 15 25 14z"/><path d="M55 60c17 2 30-10 25-26-4 10-12 15-25 14z"/><rect x="32" y="61" width="36" height="8" rx="2"/><path d="M44 69c-3 11-7 17-14 22h17l3-12 3 12h17c-7-5-11-11-14-22z"/></symbol>

  <!-- Kartenrückseite: oben aramäische Flagge (rot, goldene geflügelte Sonne),
       unten assyrische Flagge (weiß, goldene Sonne im blauen Stern, gewellte Strahlen),
       dazwischen ein fließender Farbübergang. -->
  <defs>
    <linearGradient id="bk-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b30d28"/>
      <stop offset=".30" stop-color="#d0132f"/>
      <stop offset=".47" stop-color="#e8607a"/>
      <stop offset=".64" stop-color="#fdf6f4"/>
      <stop offset="1" stop-color="#ffffff"/>
    </linearGradient>
    <radialGradient id="bk-glow" cx=".5" cy=".24" r=".42">
      <stop offset="0" stop-color="#ffe680" stop-opacity=".45"/>
      <stop offset="1" stop-color="#ffe680" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bk-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".40" stop-color="#000"/>
      <stop offset=".62" stop-color="#fff"/>
    </linearGradient>
    <mask id="bk-lower" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="140">
      <rect width="100" height="140" fill="url(#bk-fade)"/>
    </mask>
    <linearGradient id="bk-sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe45c"/>
      <stop offset="1" stop-color="#f2b705"/>
    </linearGradient>
    <g id="bk-ray">
      <path d="M8 -3.4c6-3 10 3 16 0s10-3 16 0 10 3 16 0 10-3 16 0" fill="none" stroke="#1f6fd1" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M8 3.4c6-3 10 3 16 0s10-3 16 0 10 3 16 0 10-3 16 0" fill="none" stroke="#c8102e" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g id="bk-wing">
      <path d="M43.5 29.5C34 21.5 19 18 4 19.5l7 4.2-6 2.3 8.5 3-5.5 2.8 9 2.2-4.6 3.2 9.4 1.2-3.6 3.4 9.2-.4-2 3.2L43.5 40z"/>
      <path d="M43 33.5C35 28.5 24 26 13 25.5M43 36.5C36 34 28 33 20 33" fill="none" stroke="#c98a00" stroke-width=".7" stroke-linecap="round"/>
    </g>
  </defs>
  <symbol id="card-back" viewBox="0 0 100 140">
    <rect width="100" height="140" fill="url(#bk-grad)"/>
    <rect width="100" height="140" fill="url(#bk-glow)"/>
    <!-- Aramäische Hälfte: geflügelte Sonnenscheibe -->
    <g fill="url(#bk-sun)" stroke="#c98a00" stroke-width=".5" stroke-linejoin="round">
      <use href="#bk-wing"/>
      <use href="#bk-wing" transform="translate(100 0) scale(-1 1)"/>
      <path d="M46 40.5 43.5 50l6.5-3.5 6.5 3.5-2.5-9.5z"/>
      <circle cx="50" cy="34" r="7.2"/>
    </g>
    <circle cx="50" cy="34" r="4.3" fill="none" stroke="#c98a00" stroke-width=".7"/>
    <!-- Assyrische Hälfte: Sonne im vierzackigen Stern mit gewellten Strahlen -->
    <g mask="url(#bk-lower)">
      <use href="#bk-ray" transform="translate(50 106) rotate(34.2)"/>
      <use href="#bk-ray" transform="translate(50 106) rotate(-34.2)"/>
      <use href="#bk-ray" transform="translate(50 106) scale(-1 1) rotate(34.2)"/>
      <use href="#bk-ray" transform="translate(50 106) scale(-1 1) rotate(-34.2)"/>
      <path d="M50 87 54.2 101.8 69 106 54.2 110.2 50 125 45.8 110.2 31 106 45.8 101.8z" fill="#5aa9e6" stroke="#1f6fd1" stroke-width=".8" stroke-linejoin="round"/>
      <circle cx="50" cy="106" r="6.2" fill="url(#bk-sun)" stroke="#c98a00" stroke-width=".6"/>
    </g>
  </symbol>
</svg>`;

let spriteReady = false;
function ensureSprite() {
  if (spriteReady) return;
  document.body.insertAdjacentHTML('afterbegin', SPRITE);
  spriteReady = true;
}

const suitSvg = (s, cls = '') => `<svg class="sv ${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#suit-${s}"/></svg>`;

// Klassische Anordnung der Zahlkarten: [x%, y%, gedreht]
const PIPS = {
  2: [[50, 0], [50, 100, 1]],
  3: [[50, 0], [50, 50], [50, 100, 1]],
  4: [[0, 0], [100, 0], [0, 100, 1], [100, 100, 1]],
  5: [[0, 0], [100, 0], [50, 50], [0, 100, 1], [100, 100, 1]],
  6: [[0, 0], [100, 0], [0, 50], [100, 50], [0, 100, 1], [100, 100, 1]],
  7: [[0, 0], [100, 0], [50, 25], [0, 50], [100, 50], [0, 100, 1], [100, 100, 1]],
  8: [[0, 0], [100, 0], [50, 25], [0, 50], [100, 50], [50, 75, 1], [0, 100, 1], [100, 100, 1]],
  9: [[0, 0], [100, 0], [0, 33.3], [100, 33.3], [50, 50], [0, 66.7, 1], [100, 66.7, 1], [0, 100, 1], [100, 100, 1]],
  10: [[0, 0], [100, 0], [50, 16.7], [0, 33.3], [100, 33.3], [0, 66.7, 1], [100, 66.7, 1], [50, 83.3, 1], [0, 100, 1], [100, 100, 1]],
};

const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};

export function cardEl(id, { mini = false } = {}) {
  ensureSprite();
  const r = rankOf(id);
  const s = suitOf(id);
  const c = el('div', `card${s === 'H' || s === 'D' ? ' red' : ''}${mini ? ' mini' : ''}${r === '10' ? ' ten' : ''}`);
  c.dataset.id = id;
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', cardLongName(id));
  const corner = `<span class="r">${shortRank(id)}</span>${suitSvg(s, 's')}`;
  c.append(el('div', 'corner tl', corner), el('div', 'corner br', corner));
  if (mini) return c;
  if (r === 'A') {
    c.append(el('div', 'ace', suitSvg(s)));
  } else if (['J', 'Q', 'K'].includes(r)) {
    c.append(el('div', 'face', `<svg class="motif" viewBox="0 0 100 100" aria-hidden="true"><use href="#face-${r}"/></svg>
      <span class="fr">${shortRank(id)}</span>${suitSvg(s, 'fs')}`));
  } else {
    const p = el('div', `pips pips-${r}`);
    for (const [x, y, flip] of PIPS[Number(r)]) {
      const pip = el('span', `pip${flip ? ' flip' : ''}`, suitSvg(s));
      pip.style.left = `${x}%`;
      pip.style.top = `${y}%`;
      p.append(pip);
    }
    c.append(p);
  }
  return c;
}

export function backEl() {
  ensureSprite();
  const c = el('div', 'card back', '<svg class="back-art" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#card-back"/></svg>');
  c.setAttribute('aria-hidden', 'true');
  return c;
}

/** Kurztext mit Farbe für Verlauf & Hinweise */
export function cardText(id) {
  const s = suitOf(id);
  return `<span class="c${s === 'H' || s === 'D' ? ' red' : ''}" dir="ltr">${shortRank(id)}${SUIT_SYMBOL[s]}</span>`;
}
