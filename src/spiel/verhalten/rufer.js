// Rufer: bleibt hinten, heilt verletzte Verbündete und ruft neue herbei, wenn wenige da sind.
const PAUSE = 4.5;

export function rufer(m, art, k) {
  if (k.abstand < 3) k.gehe(-1);
  else if (k.abstand > 5.5) k.gehe(1);
  m.takt -= k.dt;
  if (m.takt > 0 || m.cold > 0) return;
  m.takt = PAUSE;
  m.atk = 0.5;
  k.effekt('siegel');
  const nahe = k.verbuendete(6);
  for (const o of nahe) o.hp = Math.min(o.max, o.hp + o.max * 0.3);
  if (nahe.length < 3) k.rufe(art.ruft);
}
