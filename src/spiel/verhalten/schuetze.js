// Schütze: hält Abstand und wirft bei freier Sicht bremsende Netze.
const PAUSE = 2.2;

export function schuetze(m, art, k) {
  const frei = k.sieht();
  if (k.abstand < 2.4) k.gehe(-1);
  else if (k.abstand > 4.5 || !frei) k.gehe(1);
  m.takt -= k.dt;
  if (m.takt > 0 || !frei || m.cold > 0) return;
  m.takt = PAUSE;
  m.atk = 0.4;
  k.wirf('netz', art.schaden, (held) => (held.langsam = 1.2));
}
