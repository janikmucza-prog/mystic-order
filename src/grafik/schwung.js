// Der Bogen, den eine Waffe im Augenblick des Treffers durch die Luft zieht.
const DAUER = 0.24; // Anteil der Effektzeit, in dem der Bogen vergeht
const [WEITE, DICKE] = [60, 26]; // Bildpunkte
const BIS = 0.95; // Winkel, an dem der Schlag ankommt
const STUECKE = 14;
const FARBEN = [
  [1, '190,120,70'],
  [0.55, '225,170,120'],
  [0.18, '255,240,220'],
];

// f.zu: Punkt auf der Karte, zu dem der Schlag geht
export function zeichneSchwung(g, f, x, y) {
  const p = f.t / DAUER;
  if (p >= 1) return;
  const [dx, dy] = [f.zu.x - f.x, f.zu.y - f.y];
  const seite = dx - dy < 0 ? -1 : 1; // Bildschirm: rechts positiv
  g.save();
  g.translate(x, y - 58);
  g.scale(seite, 1);
  g.rotate(Math.atan2((dx + dy) / 2, Math.abs(dx - dy)) * 0.6);
  g.globalCompositeOperation = 'lighter';
  // Von oben nach vorn unten, zur Spitze hin breiter und heller, dahinter verweht er
  const von = -1.5 + p * 1.6;
  for (let k = 0; k < STUECKE; k++) {
    const an = (k + 1) / STUECKE;
    const w = von + ((BIS - von) * k) / STUECKE;
    const breite = DICKE * an * Math.sqrt(1 - an * 0.8);
    const kraft = an * (1 - p);
    for (const [anteil, farbe] of FARBEN) {
      g.beginPath();
      g.arc(0, 0, WEITE - (1 - an) * 6, w, w + (BIS - von) / STUECKE);
      g.lineWidth = Math.max(0.5, breite * anteil);
      g.strokeStyle = `rgba(${farbe},${0.5 * kraft})`;
      g.stroke();
    }
  }
  g.restore();
}
