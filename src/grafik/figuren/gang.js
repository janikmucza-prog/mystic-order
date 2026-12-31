// Bewegungsarten der gemalten Figuren. Neue Gangart: Funktion (p, t) schreiben und eintragen.
// p ist der Schrittwinkel aus der gelaufenen Strecke, t die Zeit in Sekunden.
// Ergebnis: hub (Bildpunkte nach oben), neigung (Bogenmaß), schritt (-1 bis 1, welches Bein vorn ist)
export const GANG = {
  beine: (p) => ({ hub: Math.abs(Math.cos(p)) * 3, neigung: Math.sin(p) * 0.022, schritt: Math.sin(p) }),
  gewand: (p) => ({ hub: Math.abs(Math.cos(p)) * 2.4, neigung: Math.sin(p) * 0.035, schritt: Math.sin(p) * 0.35 }),
  huschen: (p, t) => ({
    hub: Math.abs(Math.cos(p * 2)) * 2.5,
    neigung: Math.sin(p * 2) * 0.04,
    schritt: Math.sin(t * 22) * 0.8,
  }),
};
