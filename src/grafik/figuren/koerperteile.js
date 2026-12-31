// Feinere Körperteile für die Klassenfiguren: Gesicht, Haar, Gewand mit Falten, Umhang, Kette.
import { rnd } from '../../kern/mathe.js';
import { backe } from '../../kern/leinwand.js';
import { bild } from '../bilder.js';
import { T, plain, mesh, ball, hideTex } from './werkzeug.js';

const glocke = (x, y, mx, my, bx, by) => Math.exp(-(((x - mx) / bx) ** 2) - ((y - my) / by) ** 2);

// Gewebe mit Flecken und Abrieb: feine Fäden, darüber weicher Schmutz
const gewebe = (() => {
  const t = new T.CanvasTexture(
    backe(
      256,
      256,
      (g) => {
        g.fillStyle = '#c4c0b8';
        g.fillRect(0, 0, 256, 256);
        for (let k = 0; k < 5200; k++) {
          const v = 90 + rnd(k, 4) * 165,
            quer = k % 2;
          g.fillStyle = `rgba(${v},${v},${v * 0.96},.35)`;
          g.fillRect(rnd(k, 1) * 256, rnd(k, 2) * 256, quer ? 3 + rnd(k, 3) * 9 : 1, quer ? 1 : 3 + rnd(k, 3) * 9);
        }
        for (let k = 0; k < 70; k++) {
          const x = rnd(k, 31) * 256,
            y = rnd(k, 32) * 256,
            r = 8 + rnd(k, 33) * 34,
            f = g.createRadialGradient(x, y, 0, x, y, r);
          f.addColorStop(0, k % 3 ? 'rgba(48,38,28,.34)' : 'rgba(255,250,235,.22)');
          f.addColorStop(1, 'rgba(60,50,40,0)');
          g.fillStyle = f;
          g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
      },
      1,
    ),
  );
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
})();

// Gemalte Oberflächen, je einmal als 3D-Textur. Ohne geladenes Bild gilt das berechnete Gewebe.
const WIEDERHOLUNG = { tuch: [3, 3], leder: [2, 2], rinde: [3, 1], bronze: [2, 2], eisen: [2, 2] };
const oberflaechen = {};
function oberflaeche(art) {
  if (!bild(art)) return gewebe;
  if (!oberflaechen[art]) {
    const t = new T.Texture(bild(art));
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(...WIEDERHOLUNG[art]);
    t.needsUpdate = true;
    oberflaechen[art] = t;
  }
  return oberflaechen[art];
}

// Leder, Stoff, Rinde und Metall mit Gebrauchsspuren. art: siehe WIEDERHOLUNG
export function werkstoff(c, m = 0, r = 0.85, art = 'tuch') {
  const map = oberflaeche(art);
  return new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, map, bumpMap: map, bumpScale: 0.008 });
}

export const hautStoff = (c) =>
  new T.MeshStandardMaterial({
    color: c,
    roughness: 0.62,
    vertexColors: true,
    bumpMap: hideTex,
    bumpScale: 0.0035,
  });

// Schmutziger Stoff: nach unten dunkler durch Eckfarben (siehe gewand)
export const tuchStoff = (c) => {
  const m = werkstoff(c, 0, 0.95);
  m.vertexColors = true;
  m.side = T.DoubleSide;
  return m;
};

// Kopf aus einer verformten Kugel. art: { schmal, kinn, bart, alt }
export function gesicht(h, stoff, art = {}) {
  const { schmal = 1, kinn = 1, bart = 0, alt = 0 } = art;
  const g = new T.SphereGeometry(1, 72, 56),
    v = g.attributes.position,
    farbe = new Float32Array(v.count * 3);
  for (let i = 0; i < v.count; i++) {
    let x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i);
    const vorn = z > 0 ? Math.min(1, z * 1.6) : 0,
      ax = Math.abs(x),
      kiefer = Math.max(0, -y - 0.05);
    const augen = glocke(ax, y, 0.34, 0.1, 0.17, 0.11) * vorn,
      braue = glocke(ax, y, 0.32, 0.29, 0.3, 0.08) * vorn,
      nase = glocke(x, y, 0, -0.08, 0.1, 0.24) * vorn,
      spitze = glocke(x, y, 0, -0.2, 0.13, 0.09) * vorn,
      wange = glocke(ax, y, 0.52, -0.12, 0.17, 0.14) * vorn,
      hohl = glocke(ax, y, 0.46, -0.42, 0.15, 0.18) * vorn,
      mund = glocke(x, y, 0, -0.47, 0.25, 0.035) * vorn,
      lippe = (glocke(x, y, 0, -0.41, 0.2, 0.045) + glocke(x, y, 0, -0.55, 0.18, 0.05)) * vorn,
      kinnV = glocke(x, y, 0, -0.8, 0.26, 0.15) * vorn;
    z += -augen * 0.19 + braue * 0.1 + nase * 0.17 + spitze * 0.15 + wange * 0.07 - hohl * (0.06 + alt * 0.07);
    z += -mund * 0.07 + lippe * 0.05 + kinnV * 0.16 * kinn;
    x *= (1 - kiefer * 0.36) * schmal;
    if (z < 0) z *= 1.05;
    v.setXYZ(i, x * 0.093, y * 0.128, z * 0.108);
    const falte = alt * Math.max(0, Math.sin(y * 46)) * glocke(x, y, 0, 0.5, 0.5, 0.14) * 0.25;
    const stoppel = bart * vorn * Math.min(1, Math.max(0, (-y - 0.25) * 3)) * (0.7 + rnd(i, 3) * 0.3);
    const hell = Math.max(0.12, 1 - augen * 0.72 - mund * 0.65 - hohl * 0.28 - falte - stoppel * 0.55);
    farbe.set([hell, hell * (1 - lippe * 0.2), hell * (1 - lippe * 0.22)], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(farbe, 3));
  g.computeVertexNormals();
  const kopf = mesh(g, stoff, 0, 0.01, 0.01, h);
  const auge = plain(0xb9b2a2, 0, 0.35),
    iris = plain(0x15100c, 0, 0.2);
  [-1, 1].forEach((s) => {
    ball(0.0125, auge, s * 0.032 * schmal, 0.022, 0.083, h, 1.15, 0.62, 0.8);
    ball(0.0062, iris, s * 0.031 * schmal, 0.022, 0.0925, h, 1, 1, 0.5);
    const lid = ball(0.0155, stoff, s * 0.032 * schmal, 0.0295, 0.082, h, 1.2, 0.5, 0.9);
    faerbe(lid.geometry, 0.55);
    const ohr = ball(0.022, stoff, s * 0.09 * schmal, 0.005, -0.005, h, 0.4, 1.2, 0.8);
    faerbe(ohr.geometry, 0.8);
  });
  const hals = mesh(new T.CylinderGeometry(0.052, 0.068, 0.17, 18), stoff, 0, -0.155, -0.015, h);
  faerbe(hals.geometry, 0.62);
  return kopf;
}

// Gleichmäßige Eckfarbe, damit Teile mit vertexColors nicht schwarz bleiben
export function faerbe(g, wert) {
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(wert), 3));
  return g;
}

// Haarsträhnen entlang des Kopfes: viele dünne, gebogene Röhren
export function haar(h, stoff, { zahl = 46, laenge = 0.3, von = 0.9, bis = 5.4, hoch = 0.06, weit = 1 }) {
  for (let k = 0; k < zahl; k++) {
    const a = von + ((bis - von) * k) / (zahl - 1) + rnd(k, 5) * 0.08,
      l = laenge * (0.75 + rnd(k, 6) * 0.45),
      c = Math.sin(a),
      s = Math.cos(a),
      r = (0.108 + rnd(k, 7) * 0.012) * weit;
    const p = [
      [c * 0.03, 0.138, s * 0.03],
      [c * r * 0.75, 0.115, s * r * 0.8],
      [c * r, hoch, s * r * 1.08],
      [c * r * 1.08, hoch - l * 0.55, s * r * 1.12 - 0.012],
      [c * r * (1.0 + rnd(k, 8) * 0.25), hoch - l, s * r * 1.05 - 0.02],
    ].map((q) => new T.Vector3(...q));
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 12, 0.008 + rnd(k, 9) * 0.006, 5), stoff, 0, 0, 0, h);
  }
}

export function bart(h, stoff, { zahl = 60, laenge = 0.16 }) {
  for (let k = 0; k < zahl; k++) {
    const t = rnd(k, 11) * 2 - 1,
      q = rnd(k, 12),
      l = laenge * (1 - Math.abs(t) * 0.55) * (0.7 + q * 0.5),
      x = t * 0.076,
      y = -0.055 - (1 - Math.abs(t)) * 0.045 * q - Math.abs(t) * -0.03,
      z = 0.1 - t * t * 0.06;
    const p = [
      [x * 0.9, y, z - 0.012],
      [x * 1.05, y - l * 0.4, z + 0.018],
      [x * 0.7, y - l, z + 0.004],
    ].map((v) => new T.Vector3(...v));
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 7, 0.0075, 5), stoff, 0, 0, 0, h);
  }
}

// Gewand aus Profil [Radius, Höhe] von oben nach unten, mit Falten und zerrissenem Saum.
// offen: Winkelbereich, der vorn frei bleibt
export function gewand(p, stoff, profil, art = {}) {
  const { falten = 13, tiefe = 0.13, riss = 0.05, sx = 1, sz = 0.8, offen = 0, saat = 1, mitte = 0 } = art;
  const kurve = new T.SplineCurve(profil.map((q) => new T.Vector2(...q))),
    N = 96,
    H = 26,
    g = new T.PlaneGeometry(1, 1, N, H),
    v = g.attributes.position,
    farbe = new Float32Array(v.count * 3);
  for (let j = 0; j <= H; j++) {
    const t = j / H,
      q = kurve.getPoint(t);
    for (let i = 0; i <= N; i++) {
      const u = (i % N) / N,
        a = offen ? mitte + offen / 2 + (i / N) * (6.2832 - offen) : u * 6.2832,
        wirr = rnd(Math.floor(u * falten), saat) * 1.4,
        f = Math.sin(a * falten + wirr * 0.6) * 0.6 + Math.sin(a * falten * 0.47 + saat) * 0.4,
        r = q.x * (1 + f * tiefe * t),
        fetzen = t > 0.86 ? (rnd(i, saat + 20) * 0.6 + Math.sin(a * 9 + saat) * 0.4) * riss * ((t - 0.86) / 0.14) : 0,
        n = j * (N + 1) + i;
      v.setXYZ(n, Math.sin(a) * r * sx, q.y + fetzen, Math.cos(a) * r * sz);
      const hell = (0.72 + f * 0.3) * (1 - t * t * 0.42) * (0.9 + rnd(i * 7, j) * 0.1);
      farbe.set([hell, hell, hell], n * 3);
    }
  }
  g.setAttribute('color', new T.BufferAttribute(farbe, 3));
  g.computeVertexNormals();
  return mesh(g, stoff, 0, 0, 0, p);
}

// Durchhängende Kette zwischen zwei Punkten
export function kette(p, stoff, a, b, durchhang = 0.08, glieder = 12, r = 0.014) {
  for (let k = 0; k <= glieder; k++) {
    const t = k / glieder,
      o = mesh(new T.TorusGeometry(r, r * 0.32, 6, 10), stoff, 0, 0, 0, p);
    o.position.set(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * durchhang,
      a[2] + (b[2] - a[2]) * t,
    );
    o.rotation.set(k % 2 ? 1.2 : 0.1, k % 2 ? 0.4 : 1.3, 0.5);
  }
}

// Röhre durch Punkte, für Ranken, Riemen und Schläuche
export const rohr = (p, stoff, punkte, r, seg = 24) =>
  mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(punkte.map((q) => new T.Vector3(...q))), seg, r, 7),
    stoff,
    0,
    0,
    0,
    p,
  );
