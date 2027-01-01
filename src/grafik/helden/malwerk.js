// Malt Körper und Ausrüstung mit der Grafikkarte: schräg von oben wie im Spiel, warmes Licht links, kühler Schein rechts.
// Dasselbe Licht wie in werkzeuge/figuren/malen.py, damit Helden und Gegner zusammenpassen.
const KNOCHEN = 20;
const PUNKTE = `#version 300 es
precision highp float;
in vec3 ort, normale; in vec4 farbe, anteile; in vec2 uv; in uvec4 knochen;
uniform vec4 lage[${KNOCHEN * 3}];
uniform vec4 blick, platz; // blick: cos und sin von Azimut und Neigung; platz: Maßstab x, y und Standpunkt x, y
uniform float tief;
out vec3 n, ruhe, jetzt; out vec4 ton; out vec2 stelle;
vec3 dreh(vec3 p) {
  p = vec3(p.x * blick.x + p.z * blick.y, p.y, -p.x * blick.y + p.z * blick.x);
  return vec3(p.x, p.y * blick.z - p.z * blick.w, p.y * blick.w + p.z * blick.z);
}
void main() {
  vec4 z[3]; z[0] = vec4(0); z[1] = vec4(0); z[2] = vec4(0);
  for (int i = 0; i < 3; i++) for (int k = 0; k < 3; k++) z[k] += anteile[i] * lage[int(knochen[i]) * 3 + k];
  vec4 p = vec4(ort, 1);
  ruhe = ort; jetzt = vec3(dot(z[0], p), dot(z[1], p), dot(z[2], p));
  n = dreh(vec3(dot(z[0].xyz, normale), dot(z[1].xyz, normale), dot(z[2].xyz, normale)));
  vec3 q = dreh(jetzt);
  ton = farbe; stelle = uv;
  gl_Position = vec4(q.x * platz.x + platz.z, q.y * platz.y + platz.w, -q.z * tief, 1);
}`;
const FARBE = `#version 300 es
precision highp float;
in vec3 n, ruhe, jetzt; in vec4 ton; in vec2 stelle;
uniform sampler2D bild; uniform float gemalt, hell;
out vec4 aus;
const vec3 WARM = vec3(-.5, .62, .6), KUEHL = vec3(.75, .3, -.58);
// Zu lange Häute zwischen zwei Gliedern: wie weit sich die Haut in irgendeiner Richtung gegen die Ruhe dehnt
bool riss() {
  vec3 a = dFdx(ruhe), b = dFdy(ruhe), c = dFdx(jetzt), d = dFdy(jetzt);
  float aa = dot(a, a), ab = dot(a, b), bb = dot(b, b), cc = dot(c, c), cd = dot(c, d), dd = dot(d, d);
  float det = max(aa * bb - ab * ab, 1e-16), spur = (bb * cc - 2. * ab * cd + aa * dd) / det;
  float w = spur * .5 + sqrt(max(0., spur * spur * .25 - (cc * dd - cd * cd) / det));
  return w > 36.;
}
void main() {
  vec4 f = ton;
  if (gemalt > .5) f = texture(bild, stelle);
  if (f.a < .5 || riss()) discard;
  vec3 c = f.rgb, m = normalize(n);
  float oben = max(c.r, max(c.g, c.b)), satt = oben - min(c.r, min(c.g, c.b));
  float glut = clamp((oben - .8) / .2, 0., 1.) * clamp((satt - .25) / .25, 0., 1.);
  float warm = clamp(dot(m, WARM), 0., 1.), kuehl = clamp(dot(m, KUEHL), 0., 1.);
  vec3 o = c * ((.68 + .72 * warm) * (1. - glut) + glut) * vec3(1.03, 1., .95) * hell;
  o += kuehl * kuehl * vec3(.09, .13, .19) * (.3 + c);
  aus = vec4(clamp(o, 0., 1.), 1);
}`;
const FELDER = { ort: 3, normale: 3, farbe: 4, anteile: 4, uv: 2, knochen: 4 };
const QUELLE = { ort: 'orte', normale: 'normalen', farbe: 'farben', anteile: 'anteile', uv: 'uv', knochen: 'knochen' };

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
  for (const n of ['lage', 'blick', 'platz', 'tief', 'bild', 'gemalt', 'hell']) orte[n] = g.getUniformLocation(p, n);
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
    [g.TEXTURE_MIN_FILTER, g.LINEAR],
    [g.TEXTURE_MAG_FILTER, g.LINEAR],
    [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
    [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
  ])
    g.texParameteri(g.TEXTURE_2D, was, wert);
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
      g.uniform1f(orte.gemalt, t.bild ? 1 : 0);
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
