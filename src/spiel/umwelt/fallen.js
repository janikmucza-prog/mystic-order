// Reusenfallen: schnappen beim Darüberlaufen zu, halten den Helden fest und wecken alles ringsum.
const HALT = 1.5;

export const fallen = {
  beginne: (karte) => ({ fallen: karte.fallen.map(([x, y]) => ({ x, y, zu: false })) }),
  rechne(s, k) {
    for (const f of s.fallen) {
      if (f.zu || Math.hypot(f.x - k.held.x, f.y - k.held.y) > 0.5) continue;
      f.zu = true;
      k.held.fest = HALT;
      k.halteAn();
      k.verletze(4);
      k.effekt('staub', f.x, f.y);
      for (const m of k.gegner) if (Math.hypot(m.x - f.x, m.y - f.y) < 8) m.wach = true;
    }
  },
};
