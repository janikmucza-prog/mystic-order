// Plan einer Höhle: wo welches Teilstück liegt und welche Gänge sie verbinden. Noch keine Kacheln.
const RAND = 2; // Felder bis zum Rand der Karte
const LUFT = 1.7; // Fels zwischen zwei Räumen
const weite = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function setze(z, n, raeume, name, teile, passt = () => true) {
  const r = z.von(...teile[name].r);
  for (let k = 0; k < 160; k++) {
    const m = { name, r, x: z.von(RAND + r, n - RAND - r), y: z.von(RAND + r, n - RAND - r), nachbarn: new Set() };
    if (passt(m) && raeume.every((o) => weite(o, m) > o.r + r + LUFT)) {
      raeume.push(m);
      return m;
    }
  }
  return null;
}

const verbinde = (gaenge, a, b) => {
  a.nachbarn.add(b);
  b.nachbarn.add(a);
  gaenge.push([a, b]);
};
const naechster = (r, liste) => liste.reduce((a, b) => (weite(r, a) < weite(r, b) ? a : b));

// Wie viele Räume liegen auf dem Weg von a nach b?
function schritte(a, b) {
  const tiefe = new Map([[a, 0]]);
  for (const r of tiefe.keys()) for (const o of r.nachbarn) if (!tiefe.has(o)) tiefe.set(o, tiefe.get(r) + 1);
  return tiefe.get(b) ?? Infinity;
}

// Baum aus kurzen Gängen, dazu einige Schleifen zwischen Räumen, die sonst weit auseinander lägen
function vernetze(z, raeume, schleifen) {
  const gaenge = [];
  const drin = [raeume[0]];
  while (drin.length < raeume.length) {
    let beste = null;
    for (const a of drin)
      for (const b of raeume) {
        if (drin.includes(b)) continue;
        const l = weite(a, b) - a.r - b.r + z() * 4;
        if (!beste || l < beste.l) beste = { a, b, l };
      }
    verbinde(gaenge, beste.a, beste.b);
    drin.push(beste.b);
  }
  const paare = raeume.flatMap((a, i) => raeume.slice(i + 1).map((b) => [a, b]));
  paare.sort((p, q) => weite(...p) - p[0].r - p[1].r - (weite(...q) - q[0].r - q[1].r));
  let offen = schleifen;
  for (const [a, b] of paare) if (offen && schritte(a, b) >= 3 && offen--) verbinde(gaenge, a, b);
  return gaenge;
}

function versuche(z, p) {
  const n = p.groesse;
  const raeume = [];
  const anfang = setze(z, n, raeume, p.anfang, p.teile, (m) => Math.min(m.x, m.y, n - m.x, n - m.y) < 7);
  const ende = setze(z, n, raeume, p.ende, p.teile, (m) => weite(m, anfang) > n * 0.62);
  if (!ende) return null;
  const mitte = p.raeume.map((name) => setze(z, n, raeume, name, p.teile));
  if (mitte.includes(null)) return null;
  const gaenge = vernetze(z, mitte, p.schleifen);
  // Eingang, Ende und Sackgassen hängen nur an einem Gang
  verbinde(gaenge, anfang, naechster(anfang, mitte));
  verbinde(gaenge, ende, naechster(ende, mitte));
  for (const name of p.sackgassen) {
    const s = setze(z, n, raeume, name, p.teile);
    if (!s) return null;
    verbinde(gaenge, s, naechster(s, mitte));
  }
  return { raeume, gaenge, anfang, ende };
}

// p: bauplan eines Levels (daten/level/verzeichnis.js)
export function plane(z, p) {
  for (let k = 0; k < 400; k++) {
    const plan = versuche(z, p);
    if (plan) return plan;
  }
  throw new Error('Kein Platz für alle Teilstücke, groesse im Bauplan erhöhen');
}
