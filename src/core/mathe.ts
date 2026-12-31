// Kleine Rechenhelfer ohne Spielwissen.
export interface Punkt {
  x: number;
  y: number;
}

export const abstand = (a: Punkt, b: Punkt): number => Math.hypot(a.x - b.x, a.y - b.y);

export const klemme = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

// Fester Streuwert: gleiche Eingabe ergibt immer dieselbe Zahl (Texturen, Deko, Gelände).
export const streu = (x: number, y: number): number => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5;
  return v - Math.floor(v);
};
