// Körperhaltung: Stehen, Laufen (8 Bilder) und Schlagen (6 Bilder, 6 = ausgeholt).
import type { Modell } from './geruest';

export function pose(m: Modell, schritt: number, schlag: number) {
  const a = schritt < 0 ? 0 : (schritt / 8) * 6.283;
  const laeuft = schritt >= 0;
  m.beine.forEach((l, n) => {
    const q = a + n * Math.PI;
    l[0].rotation.x = laeuft ? Math.sin(q) * 0.6 : n ? -0.08 : 0.1;
    l[1].rotation.x = laeuft ? 0.1 + Math.max(0, -Math.cos(q)) * 1.05 : 0.08;
    l[2].rotation.x = -(l[0].rotation.x + l[1].rotation.x) * 0.7;
  });
  m.arme.forEach((r, n) => {
    r[0].rotation.x = laeuft ? Math.sin(a + n * Math.PI) * -0.4 : -0.08;
    r[1].rotation.x = -0.45;
  });
  m.koerper.rotation.y = laeuft ? Math.sin(a) * 0.09 : 0;
  m.koerper.position.y = m.huefte + (laeuft ? Math.abs(Math.cos(a)) * 0.05 : 0);
  m.brust.rotation.y = 0;
  if (schlag) {
    const p = 1 - schlag / 6;
    m.arme[0][0].rotation.x = -2.7 + p * 2.6;
    m.arme[0][1].rotation.x = -0.9 + p * 0.7;
    m.brust.rotation.y = -0.6 + p * 1.1;
  }
}
