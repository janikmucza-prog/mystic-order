// Nest: bewegt sich nicht, brütet aber Nachschub aus, solange es lebt.
const PAUSE = 3.2;
const HOECHSTENS = 4;

export function nest(m, art, k) {
  m.takt -= k.dt;
  if (m.takt > 0 || m.cold > 0) return;
  m.takt = PAUSE;
  if (k.verbuendete(6).filter((o) => o.gerufen).length >= HOECHSTENS) return;
  m.atk = 0.6;
  k.effekt('schlamm');
  k.rufe(art.ruft);
}
