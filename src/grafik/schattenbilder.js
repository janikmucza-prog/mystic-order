// Schattenbilder im Ringfenster: das persönliche Geheimnis jeder Klasse, als SVG-Formen um (500, 265).

const formen = {
  glockenschmied:
    '<path d="M430 340q24-24 26-86 2-50 44-50t44 50q2 62 26 86Z"/><path d="M466 300q34-30 68 0-34 26-68 0Z" fill="#f0a531"/><circle cx="500" cy="300" r="8"/><path d="M496 204v-90h8v90Z"/>',
  gezeitenruferin:
    '<path d="M390 350v-60l34-30 34 30v60ZM542 350v-74l38-32 34 32v74ZM468 350v-28h64v28ZM474 322v-52l26-18 26 18v52h-8v-44h-36v44Z"/><path d="M500 322q-14 18 0 24t0-24ZM420 300h12v16h-12ZM574 292h12v16h-12Z" fill="#f0a531"/>',
  dornenjaeger:
    '<path d="M400 360q-2-70 16-84-14-24 6-30t18 28q18 12 18 86ZM470 360q-2-74 16-90-14-24 6-30t18 28q20 16 20 92ZM544 360q-2-64 14-78-12-24 6-30t18 28q16 12 16 80Z"/><path d="M412 306q46 24 72 0t88 4" fill="none" stroke="#f0a531" stroke-width="5" stroke-dasharray="12 6"/>',
  schwarmhirte:
    '<ellipse cx="500" cy="280" rx="32" ry="62"/><circle cx="500" cy="206" r="24"/><path d="M480 250Q400 150 368 220q0 50 112 60ZM520 250q80-100 112-30 0 50-112 60ZM478 290q-80 10-84 60 50 0 88-34ZM522 290q80 10 84 60-50 0-88-34Z"/><path d="M490 190q-10-40-30-44M510 190q10-40 30-44M474 300l-50 60M526 300l50 60" fill="none" stroke="#07100f" stroke-width="6"/><path d="M486 200h10v10h-10ZM504 200h10v10h-10Z" fill="#f0a531"/>',
  spiegeltaenzer:
    '<path d="M500 150q-74 0-70 84 6 90 70 118Z"/><path d="M512 150q74 0 70 84-6 90-70 118l8-60-14-50 12-44Z" fill="none" stroke="#07100f" stroke-width="5" stroke-dasharray="9 7"/><path d="M450 232h30v9h-30Z" fill="#f0a531"/>',
  sternenleser:
    '<path d="M452 360V250q0-50 48-50t48 50v110Z"/><path d="M420 360h160v12H420Z"/><path d="m500 232 6 17 18 6-18 6-6 18-6-18-18-6 18-6Z" fill="#f0a531"/><path d="m410 170 60 40M590 160l-60 50" stroke="#f0a531" stroke-width="3"/><circle cx="410" cy="170" r="6" fill="#f0a531"/><circle cx="590" cy="160" r="6" fill="#f0a531"/>',
};

export const schattenbild = (id) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="332 97 336 336"><g fill="#040706">${formen[id]}</g></svg>`,
  );
