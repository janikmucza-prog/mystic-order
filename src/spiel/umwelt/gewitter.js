// Gewitter: Blitze kündigen sich am Boden an und treffen Freund und Feind.
export const WARNUNG = 1.4;
export const RADIUS = 1.2;

export const gewitter = {
  beginne: () => ({ takt: 3, ziele: [], schein: 0 }), // ziele: { x, y, t }
  rechne(s, k) {
    s.schein = Math.max(0, s.schein - k.dt * 2.2);
    s.takt -= k.dt;
    if (s.takt <= 0) {
      s.takt = 4 + Math.random() * 4;
      const um = (r) => (Math.random() - 0.5) * r;
      s.ziele.push({ x: k.held.x, y: k.held.y, t: WARNUNG });
      for (let n = 0; n < 2; n++)
        s.ziele.push({ x: k.held.x + um(9), y: k.held.y + um(9), t: WARNUNG + 0.2 + n * 0.25 });
    }
    for (const z of s.ziele) {
      z.t -= k.dt;
      if (z.t > 0) continue;
      s.schein = 1;
      k.effekt('blitz', z.x, z.y);
      const nah = (o) => Math.hypot(o.x - z.x, o.y - z.y) < RADIUS;
      if (nah(k.held)) k.verletze(13);
      k.gegner.filter(nah).forEach((m) => k.schade(m, 30));
    }
    s.ziele = s.ziele.filter((z) => z.t > 0);
  },
};
