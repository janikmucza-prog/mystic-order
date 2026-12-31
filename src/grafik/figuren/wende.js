// Drehen einer Figur: Die Blickrichtung zieht weich nach, und beim Wechsel der Ansicht dreht sich der Körper kurz schmal.
const DAUER = 0.15; // Sekunden für eine Drehung, in der Mitte wechselt das Bild
const ZIEHT = 14; // je Sekunde, so schnell folgt der Blick
const SCHWELLE = 0.22; // so weit (Sinus) muss die Richtung über die Grenze zwischen zwei Ansichten hinaus sein
const SCHMAL = 0.4;

function folge(b, w, dt) {
  const [quer, tief] = [w[0] - w[1], w[0] + w[1]]; // Bildschirm: rechts und unten positiv
  const l = Math.hypot(quer, tief);
  if (!l) return;
  const ziel = [quer / l, tief / l];
  // Bei einer Kehrtwende liegt die Mitte bei null, dann gilt gleich die neue Richtung
  const kehrt = b.richtung && ziel[0] * b.richtung[0] + ziel[1] * b.richtung[1] < -0.3;
  const k = b.richtung && !kehrt ? Math.min(1, dt * ZIEHT) : 1;
  const alt = b.richtung || ziel;
  b.richtung = [alt[0] + (ziel[0] - alt[0]) * k, alt[1] + (ziel[1] - alt[1]) * k];
}

// Setzt b.rechts und b.weg. w: Richtung auf der Karte oder nichts, sofort: ohne Drehung, zum Beispiel für einen Schlag.
// Gibt zurück, wie breit die Figur gerade erscheint (1: ganz)
export function wende(b, w, dt, sofort) {
  if (w) folge(b, w, dt);
  const [quer, tief] = b.richtung || [1, 1];
  const erstes = b.rechts == null;
  const rechts = erstes || Math.abs(quer) > SCHWELLE ? quer > 0 : b.rechts;
  const weg = erstes || Math.abs(tief) > SCHWELLE ? tief < 0 : b.weg;
  if (erstes || sofort) return Object.assign(b, { rechts, weg, dreht: 0 }) && 1;
  if (!(b.dreht > 0) && (rechts !== b.rechts || weg !== b.weg)) b.dreht = DAUER;
  if (!(b.dreht > 0)) return 1;
  b.dreht -= dt;
  if (b.dreht < DAUER / 2) Object.assign(b, { rechts, weg });
  return 1 - SCHMAL * Math.sin((Math.PI * Math.max(0, b.dreht)) / DAUER);
}
