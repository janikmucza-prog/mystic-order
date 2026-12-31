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
