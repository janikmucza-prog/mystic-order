// Zufall und kleine Rechenhelfer. Kennt nichts vom Spiel.

// Fester Zufall: gleiche Eingabe ergibt immer dieselbe Zahl (für Texturen und Deko).
export const rnd = (x, y) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5;
  return v - Math.floor(v);
};

// Ganzer Würfelwurf von a bis b.
export const wuerfle = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Abnehmender Ertrag: die ersten Ränge bringen am meisten, bis wird nie ganz erreicht.
export const abnehmend = (rang, von, bis) => von + ((bis - von) * 1.1 * (rang - 1)) / (rang + 5);

// Eigener Würfel: gleiche Saat ergibt immer dieselbe Folge. z() liefert 0 bis 1, dazu Hilfen für Spannen, Listen und Wahrscheinlichkeit.
export function wuerfler(saat) {
  let a = Math.floor(saat) >>> 0;
  const z = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  z.von = (lo, hi) => lo + z() * (hi - lo);
  z.ganz = (lo, hi) => lo + Math.floor(z() * (hi - lo + 1));
  z.aus = (liste) => liste[Math.floor(z() * liste.length)];
  z.mische = (liste) =>
    liste
      .map((v) => [z(), v])
      .sort((p, q) => p[0] - q[0])
      .map((p) => p[1]);
  return z;
}
