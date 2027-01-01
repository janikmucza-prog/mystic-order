// Malt Körper und Ausrüstung mit der Grafikkarte, schräg von oben wie im Spiel. Licht und Farben stehen in licht.js.
import { FARBE, PUNKTE } from './licht.js';

const FELDER = { ort: 3, normale: 3, farbe: 4, anteile: 4, uv: 2, knochen: 4, sicht: 4, tausch: 4 };
const QUELLE = {
  ort: 'orte',
  normale: 'normalen',
  farbe: 'farben',
  anteile: 'anteile',
  uv: 'uv',
  knochen: 'knochen',
  sicht: 'sicht',
  tausch: 'toenung',
};

function baue(g) {
  const p = g.createProgram();
  for (const [art, text] of [
    [g.VERTEX_SHADER, PUNKTE],
    [g.FRAGMENT_SHADER, FARBE],
  ]) {
    const s = g.createShader(art);
    g.shaderSource(s, text);
    g.compileShader(s);
    g.attachShader(p, s);
  }
  Object.keys(FELDER).forEach((name, nr) => g.bindAttribLocation(p, nr, name));
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('Malwerk: ' + g.getProgramInfoLog(p));
  const orte = {};
  for (const n of ['lage', 'blick', 'platz', 'tief', 'bild', 'karten', 'art', 'hell', 'glanz'])
    orte[n] = g.getUniformLocation(p, n);
  return { p, orte };
}

function speicher(g, teil, eigen) {
  const vao = g.createVertexArray();
  g.bindVertexArray(vao);
  Object.entries(FELDER).forEach(([name, zahl], nr) => {
    const werte = teil[QUELLE[name]];
    if (!werte) return name === 'farbe' && g.vertexAttrib4f(nr, 1, 1, 1, 1);
    const b = g.createBuffer();
    eigen.push(() => g.deleteBuffer(b));
    g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, werte, g.STATIC_DRAW);
    g.enableVertexAttribArray(nr);
    if (name === 'knochen') g.vertexAttribIPointer(nr, zahl, g.UNSIGNED_BYTE, 0, 0);
    else g.vertexAttribPointer(nr, zahl, werte instanceof Uint8Array ? g.UNSIGNED_BYTE : g.FLOAT, true, 0, 0);
  });
  const e = g.createBuffer();
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, teil.flaechen, g.STATIC_DRAW);
  eigen.push(() => (g.deleteBuffer(e), g.deleteVertexArray(vao)));
  return vao;
}

function textur(g, bild, eigen) {
  if (!bild) return null;
  const t = g.createTexture();
  eigen.push(() => g.deleteTexture(t));
  g.bindTexture(g.TEXTURE_2D, t);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, bild);
  for (const [was, wert] of [
    [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR],
    [g.TEXTURE_MAG_FILTER, g.LINEAR],
    [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
    [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
  ])
    g.texParameteri(g.TEXTURE_2D, was, wert);
  g.generateMipmap(g.TEXTURE_2D); // ohne verkleinerte Fassungen flimmern feine Klingen und Ketten
  return t;
}

// Eine Malfläche in fester Größe. Gibt null zurück, wenn das Gerät es nicht kann
export function malwerk(breit, hoch) {
  const flaeche = Object.assign(document.createElement('canvas'), { width: breit, height: hoch });
  const g = flaeche.getContext('webgl2', { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!g) return null;
  const { p, orte } = baue(g);
  const eigen = [];
  g.useProgram(p);
  g.enable(g.DEPTH_TEST);
  g.enable(g.SCISSOR_TEST);
  const nimm = (teil) => ({
    vao: speicher(g, teil, eigen),
    bild: textur(g, teil.bild, eigen),
    zahl: teil.flaechen.length,
    hell: teil.hell || 1,
    glanz: teil.glanz ?? 0.35,
    karten: teil.karten,
  });
  // feld: { x, y, b, h, fx, fy } in Bildpunkten der Malfläche, mass: Bildpunkte je Längeneinheit
  const male = (teile, lagen, { azimut, neigung, mass, hell, hoehe }, { x, y, b, h, fx, fy }) => {
    g.viewport(x, hoch - y - h, b, h);
    g.scissor(x, hoch - y - h, b, h);
    g.uniform4fv(orte.lage, lagen);
    g.uniform4f(orte.blick, Math.cos(azimut), Math.sin(azimut), Math.cos(neigung), Math.sin(neigung));
    g.uniform4f(orte.platz, (2 * mass) / b, (2 * mass) / h, (2 * fx) / b - 1, 1 - (2 * fy) / h);
    g.uniform1f(orte.tief, 0.3 / hoehe);
    for (const t of teile) {
      g.bindVertexArray(t.vao);
      g.uniform1f(orte.art, t.karten ? 2 : t.bild ? 1 : 0);
      if (t.karten) g.uniform4fv(orte.karten, t.karten);
      g.uniform1f(orte.glanz, t.glanz);
      g.uniform1f(orte.hell, hell * t.hell);
      if (t.bild) g.bindTexture(g.TEXTURE_2D, t.bild);
      g.drawElements(g.TRIANGLES, t.zahl, g.UNSIGNED_SHORT, 0);
    }
  };
  const leere = () => {
    g.scissor(0, 0, breit, hoch);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
  };
  // Nach dem Malen wird der Speicher der Grafikkarte wieder frei
  const ruhe = () => {
    for (const weg of eigen.splice(0)) weg();
    Object.assign(flaeche, { width: 1, height: 1 });
  };
  const wecke = () => Object.assign(flaeche, { width: breit, height: hoch });
  return { flaeche, nimm, male, leere, wecke, ruhe, verloren: () => g.isContextLost() };
}
