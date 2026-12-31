// Herzschlag: Im Takt des riesigen Herzens stoßen Knochendorne aus dem Boden.
export const TAKT = 2.8;
export const WARNZEIT = 0.9;
const DRAUSSEN = 0.5; // so lange stehen die Dorne

export const herzschlag = {
  beginne: (karte) => ({ t: TAKT, seit: 9, dornen: karte.dornen }), // seit: Sekunden seit dem letzten Schlag
  rechne(s, k) {
    s.t -= k.dt;
    s.seit += k.dt;
    if (s.t > 0) return;
    s.t += TAKT;
    s.seit = 0;
    if (s.dornen.some(([x, y]) => Math.hypot(x - k.held.x, y - k.held.y) < 0.7)) k.verletze(9);
  },
};

export const dorneDraussen = (s) => s.seit < DRAUSSEN;
