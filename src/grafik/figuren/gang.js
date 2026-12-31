// Bewegungsarten der gemalten Figuren. Neue Gangart: Funktion (p, t) schreiben und eintragen.
// p ist der Schrittwinkel aus der gelaufenen Strecke, t die Zeit in Sekunden.
// Ergebnis: hub (Bildpunkte nach oben), neigung (Bogenmaß), schritt (-1 bis 1, welches Bein vorn ist),
// schwebe (hub, der auch im Stehen gilt), puls (Anteil, um den die Figur kurz wächst)
export const GANG = {
  // Schwebt auch im Stehen auf und ab
  schweben: (p, t) => ({ hub: 0, neigung: Math.sin(p) * 0.03, schritt: 0, schwebe: 9 + Math.sin(t * 1.9) * 6 }),
  // Steht fest und zieht sich zusammen wie ein Muskel
  pochen: (p, t) => ({ hub: 0, neigung: 0, schritt: 0, puls: Math.max(0, Math.sin(t * 2.24)) ** 6 * 0.05 }),
  beine: (p) => ({ hub: Math.abs(Math.cos(p)) * 3, neigung: Math.sin(p) * 0.022, schritt: Math.sin(p) }),
  gewand: (p) => ({ hub: Math.abs(Math.cos(p)) * 2.4, neigung: Math.sin(p) * 0.035, schritt: Math.sin(p) * 0.35 }),
  huschen: (p, t) => ({
    hub: Math.abs(Math.cos(p * 2)) * 2.5,
    neigung: Math.sin(p * 2) * 0.04,
    schritt: Math.sin(t * 22) * 0.8,
  }),
};
