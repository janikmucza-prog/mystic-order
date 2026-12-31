// Die Karte: Räume, Säulen, Fackeln, Deko und Startpositionen. Neue Ebene = nur diese Datei.
export const N = 22;
export const START = { x: 6, y: 6 };

const RAEUME = [
  [2, 2, 9, 8],
  [11, 5, 5, 2],
  [14, 3, 6, 7],
  [5, 10, 2, 5],
  [3, 14, 10, 6],
  [13, 16, 3, 2],
  [15, 12, 5, 8],
  [17, 10, 2, 2],
];
const BLOECKE = [
  [5, 4],
  [8, 7],
  [6, 16],
  [10, 17],
  [17, 15],
];

export const karte = [...Array(N)].map(() => Array(N).fill(0));
for (const [x, y, w, h] of RAEUME) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) karte[j][i] = 1;
for (const [x, y] of BLOECKE) karte[y][x] = 0;

export const istBoden = (x, y) => karte[Math.floor(y)]?.[Math.floor(x)] === 1;

export const FACKELN = [
  [2, 2],
  [7, 2],
  [2, 6],
  [14, 3],
  [18, 3],
  [3, 14],
  [9, 14],
  [15, 12],
  [19, 14],
];

export const OBJEKTE = [
  [3.4, 3.3, 'fass'],
  [4.2, 3, 'fass'],
  [10.4, 8.5, 'saeule'],
  [15.5, 4.5, 'saeule'],
  [18.5, 8.5, 'saeule'],
  [4.5, 15.5, 'saeule'],
  [11.4, 18.4, 'fass'],
  [16.5, 18.6, 'fass'],
];

export const GEGNER_START = [
  [9, 4, 'skelett'],
  [16, 6, 'skelett'],
  [18, 8, 'brocken'],
  [8, 16, 'kobold'],
  [11, 18, 'skelett'],
  [17, 17, 'brocken'],
  [9, 8, 'kobold'],
];

// [x, y, Grundgegenstand, Seltenheit]
export const BEUTE_START = [
  [4.5, 8.5, 'breit', 1],
  [18.5, 4.5, 'ring', 2],
  [4.5, 18.5, 'amulett', 1],
  [7.5, 4.5, 'helm', 1],
];
