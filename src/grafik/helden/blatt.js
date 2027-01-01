// Malt alle Bilder eines Helden in ein Blatt: jeder Ablauf in jeder Richtung, eng gepackt, dazu die Felder wie in masse.json.
import { lege } from './rechnen.js';

const BREIT = 2048;
const RAND = 5;
const ZEILE = 512; // höchste Zeile des Blatts
const PORTION = 1024; // so viel wird auf einmal gemalt
export const MALFLAECHE = [PORTION * 2, ZEILE * 2]; // doppelt so fein, das glättet die Kanten

const blickVon = (k, r) => ({
  azimut: (r * Math.PI) / 4,
  neigung: k.neigung,
  mass: k.hoch / (k.hoehe * Math.cos(k.neigung)),
  hell: k.hell || 1,
  hoehe: k.hoehe,
});

const RICHTUNGEN = [];
for (const x of [-1, 0, 1])
  for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) RICHTUNGEN.push([x, y, z]);

// Die äußersten Punkte an jedem Knochen genügen, um zu wissen, wie viel Platz ein Bild braucht
function aeusserste({ orte, knochen, anteile, farben }) {
  const weit = new Map(); // Knochen -> je Richtung [Weite, Punkt]
  for (let i = 0; i < orte.length / 3; i++) {
    if (farben && !farben[i * 4 + 3]) continue;
    const nr = knochen[i * 4];
    if (!weit.has(nr))
      weit.set(
        nr,
        RICHTUNGEN.map(() => [-1e9, 0]),
      );
    const je = weit.get(nr);
    RICHTUNGEN.forEach(([x, y, z], r) => {
      const w = orte[i * 3] * x + orte[i * 3 + 1] * y + orte[i * 3 + 2] * z;
      if (w > je[r][0]) je[r] = [w, i];
    });
  }
  const nummern = new Set([...weit.values()].flat().map(([, i]) => i));
  return [...nummern].map((i) =>
    [orte, knochen, anteile].map((a, k) => a.subarray(i * (k ? 4 : 3), i * (k ? 4 : 3) + 3)),
  );
}

function stelle([p, knochen, anteile], lagen) {
  const aus = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    if (!anteile[i]) continue;
    const q = lege(lagen, p, 1, knochen[i] * 12);
    for (let s = 0; s < 3; s++) aus[s] += (q[s] * anteile[i]) / 255;
  }
  return aus;
}

function kasten(punkte, { azimut, neigung, mass }) {
  const [c, s, cn, sn] = [Math.cos(azimut), Math.sin(azimut), Math.cos(neigung), Math.sin(neigung)];
  let [l, r, o, u] = [1e9, -1e9, 1e9, -1e9];
  for (const [x, y, z] of punkte) {
    const a = (x * c + z * s) * mass;
    const b = -(y * cn - (z * c - x * s) * sn) * mass;
    [l, r, o, u] = [Math.min(l, a), Math.max(r, a), Math.min(o, b), Math.max(u, b)];
  }
  const [x, y] = [Math.floor(l) - RAND, Math.floor(o) - RAND];
  return { b: Math.ceil(r) + RAND - x, h: Math.min(ZEILE, Math.ceil(u) + RAND - y), fx: -x, fy: -y };
}

// Alle Bilder mit ihrem Platz im Blatt, in Zeilen gleicher Höhe
export function plane(koerper, haltung, teile) {
  const probe = teile.flatMap(aeusserste);
  const weite = koerper.knochen.length * 12;
  const bilder = [];
  let nr = 0;
  for (const was in koerper.bilder)
    for (let k = 0; k < koerper.bilder[was]; k++, nr++) {
      const lagen = koerper.haltungen[haltung].subarray(nr * weite, (nr + 1) * weite);
      const punkte = probe.map((p) => stelle(p, lagen));
      for (const r of koerper.richtungen[was])
        bilder.push({ was, k, r, lagen, ...kasten(punkte, blickVon(koerper, r)) });
    }
  const zeilen = [];
  let [x, y] = [BREIT, 0];
  for (const b of [...bilder].sort((p, q) => q.h - p.h)) {
    if (x + b.b > BREIT) {
      const letzte = zeilen[zeilen.length - 1];
      y = letzte ? letzte.y + letzte.h : 0;
      zeilen.push({ y, h: b.h, bilder: [] });
      x = 0;
    }
    zeilen[zeilen.length - 1].bilder.push(Object.assign(b, { x, y }));
    x += b.b;
  }
  const letzte = zeilen[zeilen.length - 1];
  return { bilder, zeilen, hoch: letzte.y + letzte.h };
}

// Die Angaben zum Blatt, im selben Aufbau wie bilder/figuren/masse.json
export function angaben(koerper, { bilder }) {
  const ablaeufe = {};
  for (const was in koerper.bilder) {
    const felder = koerper.richtungen[was].flatMap((r) => bilder.filter((b) => b.was === was && b.r === r));
    ablaeufe[was] = { bilder: koerper.bilder[was], felder: felder.map((b) => [b.x, b.y, b.b, b.h, b.fx, b.fy]) };
  }
  ablaeufe.schlag.trifft = koerper.trifft;
  return { hoehe: koerper.hoch, weite: koerper.weite, ablaeufe };
}

// Die Bilder einer Zeile in Stücken, die auf die Malfläche passen
function portionen({ bilder }) {
  const aus = [];
  for (const b of bilder) {
    const letzte = aus[aus.length - 1];
    if (letzte && b.x + b.b - letzte[0].x <= PORTION) letzte.push(b);
    else aus.push([b]);
  }
  return aus;
}

// Malt Stück für Stück. Dazwischen läuft das Spiel weiter: pause() wartet auf das nächste Bild und sagt, ob es weitergehen soll.
// Gibt null zurück, wenn nicht
export async function maleBlatt(werk, koerper, plan, teile, pause) {
  const blatt = Object.assign(document.createElement('canvas'), { width: BREIT, height: plan.hoch });
  const g = blatt.getContext('2d');
  werk.wecke();
  const stuecke = teile.map(werk.nimm);
  let weiter = true;
  for (const z of plan.zeilen)
    for (const bilder of portionen(z)) {
      if (!weiter) break;
      werk.leere();
      const ab = bilder[0].x;
      for (const { x, b, h, fx, fy, r, lagen } of bilder) {
        const blick = blickVon(koerper, r);
        const doppelt = { x: (x - ab) * 2, y: 0, b: b * 2, h: h * 2, fx: fx * 2, fy: fy * 2 };
        werk.male(stuecke, lagen, { ...blick, mass: blick.mass * 2 }, doppelt);
      }
      const breit = Math.min(PORTION, BREIT - ab);
      g.drawImage(werk.flaeche, 0, 0, breit * 2, z.h * 2, ab, z.y, breit, z.h);
      weiter = await pause();
    }
  werk.ruhe();
  if (weiter && !werk.verloren()) return blatt;
  blatt.width = 0;
  return null;
}
