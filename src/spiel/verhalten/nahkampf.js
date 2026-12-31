// Nahkampf: läuft auf den Helden zu, holt sichtbar aus und trifft, wenn er dann noch in Reichweite ist.
const TAKT = 1.2; // Sekunden von Schlag zu Schlag
const DAUER = 0.56;
const NACHSETZEN = 0.4; // so viele Felder reicht der Schlag weiter als der Schritt davor

export function nahkampf(m, art, k) {
  if (k.abstand > k.nah) return k.gehe(1);
  if (m.cold > 0 || m.ruhe > 0) return;
  m.ruhe = TAKT * (0.9 + Math.random() * 0.2);
  // art.schaden ist der Schaden je Sekunde, ein Schlag trägt den Anteil seines Takts
  k.holeAus(DAUER, () => {
    if (k.entfernung() <= k.nah + NACHSETZEN) k.verletze(art.schaden * TAKT * (0.75 + Math.random() * 0.5));
  });
}
