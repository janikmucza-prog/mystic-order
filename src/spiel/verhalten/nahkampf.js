// Nahkampf: läuft auf den Helden zu und schlägt zu, sobald er dran ist.
export function nahkampf(m, art, k) {
  if (k.abstand > k.nah) return k.gehe(1);
  if (m.cold > 0) return;
  k.verletze(art.schaden * k.dt);
  if (m.atk < -0.45) m.atk = 0.35;
}
