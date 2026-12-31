// Bewegungsarten der gemalten Figuren. Neue Gangart: Funktion ({ runden, t }) schreiben und eintragen.
// runden zählt die Doppelschritte aus der gelaufenen Strecke, t ist die Zeit in Sekunden.
// Ergebnis: phase (0 bis 1, Stelle im Schrittraster), immer (Raster auch im Stehen),
// schwebe (Bildpunkte über dem Boden), puls (Anteil, um den die Figur kurz wächst)
export const GANG = {
  laufen: ({ runden }) => ({ phase: runden % 1 }),
  // Schwebt auch im Stehen auf und ab, Tuch und Fäden wehen
  schweben: ({ runden, t }) => ({ phase: (t * 0.4 + runden) % 1, immer: true, schwebe: 9 + Math.sin(t * 1.9) * 6 }),
  // Steht fest und zieht sich zusammen wie ein Muskel
  pochen: ({ t }) => ({ phase: 0, puls: Math.max(0, Math.sin(t * 2.24)) ** 6 * 0.05 }),
};
