// Schütze: hält Abstand und schießt bei freier Sicht. wurf nennt das Geschoss, bremst die Sekunden, die es verlangsamt.
const PAUSE = 2.2;

export function schuetze(m, art, k) {
  const frei = k.sieht();
  if (k.abstand < 2.4) k.gehe(-1);
  else if (k.abstand > 4.5 || !frei) k.gehe(1);
  m.takt -= k.dt;
  if (m.takt > 0 || !frei || m.cold > 0) return;
  m.takt = PAUSE;
  const wirf = () => k.wirf(art.wurf, art.schaden, art.bremst && ((held) => (held.langsam = art.bremst)));
  k.holeAus(0.56, wirf, true);
}
