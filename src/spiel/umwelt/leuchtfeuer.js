// Leuchtfeuer: Ein Lichtstrahl kreist um die Lampe und blendet jeden Gegner, den er streift.
const TEMPO = 0.6; // Bogenmaß je Sekunde
export const OEFFNUNG = 0.2; // halber Winkel des Strahls
const BLENDUNG = 0.9;

export const leuchtfeuer = {
  beginne: (karte) => ({ winkel: 0, mitte: karte.mitte }),
  rechne(s, k) {
    s.winkel = (s.winkel + TEMPO * k.dt) % (2 * Math.PI);
    const [x, y] = s.mitte;
    for (const m of k.gegner) {
      const d = Math.atan2(m.y - y, m.x - x) - s.winkel;
      if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < OEFFNUNG) m.fest = Math.max(m.fest, BLENDUNG);
    }
  },
};
