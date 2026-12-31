// Gemalte Symbole für Knöpfe und Gegenstände, auf 96×96.
type G = CanvasRenderingContext2D;

function verlauf(g: G, ...farben: string[]) {
  const q = g.createLinearGradient(20, 14, 74, 86);
  farben.forEach((f, i) => q.addColorStop(i / (farben.length - 1), f));
  return q;
}

// Fläche aus Punktpaaren: "x,y x,y ..."
function form(g: G, farbe: string | CanvasGradient, punkte: string) {
  g.beginPath();
  punkte.split(' ').forEach((p, i) => {
    const [x, y] = p.split(',').map(Number);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.closePath();
  g.fillStyle = farbe;
  g.fill();
  g.strokeStyle = '#0b1518';
  g.lineWidth = 2;
  g.stroke();
}

function bogen(g: G, farbe: string | CanvasGradient, breite: number, r: number, von = 0, bis = 6.29, y = 48) {
  g.beginPath();
  g.arc(48, y, r, von, bis);
  g.strokeStyle = farbe;
  g.lineWidth = breite;
  g.stroke();
}

const metall = (g: G) => verlauf(g, '#e3dcc8', '#6f7a78', '#2b3436');
const bronze = (g: G) => verlauf(g, '#e8c078', '#9a7440', '#3e2c14');
const leder = (g: G) => verlauf(g, '#8a6238', '#24160b');

function hammer(g: G) {
  form(g, '#4a3420', '22,80 30,88 62,44 54,38');
  form(g, metall(g), '34,26 56,10 84,44 62,60');
  form(g, bronze(g), '34,26 41,21 69,55 62,60');
}

function flasche(g: G, farben: string[]) {
  form(g, '#3a2a18', '40,8 56,8 56,18 40,18');
  form(g, verlauf(g, ...farben), '40,18 56,18 56,34 74,52 76,72 62,88 34,88 20,72 22,52 40,34');
  form(g, '#e3dcc877', '30,54 36,50 34,70 29,68');
}

const MALER: Record<string, (g: G) => void> = {
  hammer,
  angriff: hammer,
  droehnhieb(g) {
    hammer(g);
    bogen(g, '#f0a531', 4, 30, 0.2, 2.2, 56);
    bogen(g, '#f0a531', 3, 42, 0.4, 2, 50);
  },
  grundton(g) {
    form(g, bronze(g), '48,18 62,26 66,54 76,66 20,66 30,54 34,26');
    form(g, bronze(g), '42,68 54,68 48,78');
    bogen(g, '#e3dcc8', 3, 40, -0.6, 0.6);
    bogen(g, '#e3dcc8', 3, 40, 2.54, 3.74);
  },
  glutbeschlag(g) {
    form(g, verlauf(g, '#ffe9a0', '#f0781a', '#6a0c02'), '50,6 60,30 72,26 80,56 68,84 48,92 26,82 18,56 30,34 36,48');
    form(g, metall(g), '34,54 62,54 66,66 54,66 54,78 42,78 42,66 30,66');
  },
  axt(g) {
    form(g, '#4a3420', '22,82 30,90 72,22 64,16');
    form(g, metall(g), '56,14 80,8 90,34 76,52 68,34 60,30');
  },
  schild(g) {
    bogen(g, '#4f6b62', 36, 18);
    bogen(g, '#9a7440', 6, 36);
    form(g, bronze(g), '48,34 62,48 48,62 34,48');
  },
  helm(g) {
    form(g, leder(g), '18,70 20,42 32,20 48,12 64,20 76,42 78,70 62,70 58,50 38,50 34,70');
    form(g, bronze(g), '20,44 76,44 76,52 20,52');
  },
  ruestung(g) {
    form(g, leder(g), '30,12 42,22 54,22 66,12 86,28 76,46 68,40 72,86 24,86 28,40 20,46 10,28');
    form(g, bronze(g), '34,34 62,34 58,54 38,54');
  },
  handschuhe(g) {
    form(g, leder(g), '30,88 28,58 14,40 22,34 34,46 32,16 42,14 46,40 50,10 60,12 60,40 66,16 76,20 72,62 66,88');
  },
  stiefel(g) {
    form(g, leder(g), '30,10 58,10 56,56 80,66 84,84 28,84');
    form(g, metall(g), '28,78 84,78 84,86 28,86');
  },
  ring(g) {
    bogen(g, bronze(g), 11, 24, 0, 6.29, 56);
    form(g, verlauf(g, '#bfe8e0', '#1f6a60'), '48,18 60,32 48,44 36,32');
  },
  amulett(g) {
    bogen(g, bronze(g), 4, 34, 0.5, 2.65, 12);
    form(g, verlauf(g, '#ffe0a0', '#8a4a08'), '48,46 64,64 48,86 32,64');
  },
  lebenstrank: (g) => flasche(g, ['#e86a6a', '#8e1220', '#2a0206']),
  manatrank: (g) => flasche(g, ['#8fd8cc', '#1f6a66', '#061e20']),
};

export function male(cv: HTMLCanvasElement, name: string) {
  const g = cv.getContext('2d')!;
  g.lineCap = 'round';
  g.shadowColor = '#000';
  g.shadowBlur = 5;
  MALER[name]?.(g);
}
