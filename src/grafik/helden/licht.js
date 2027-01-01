// Die beiden kleinen Programme der Grafikkarte: wo ein Punkt des Körpers im Bild liegt und welche Farbe er dort hat.
// Warmes Licht von links oben, kühler Schein von rechts hinten, wie in werkzeuge/figuren/malen.py. Dazu Schatten in Falten,
// Glanz auf Stahl und dunkle Kanten, damit sich die Figur vom Boden löst.
export const KNOCHEN = 20;

export const PUNKTE = `#version 300 es
precision highp float;
in vec3 ort, normale; in vec4 farbe, anteile, sicht, tausch; in vec2 uv; in uvec4 knochen;
uniform vec4 lage[${KNOCHEN * 3}];
uniform vec4 blick, platz; // blick: cos und sin von Azimut und Neigung; platz: Maßstab x, y und Standpunkt x, y
uniform float tief;
out vec3 n, ruhe, jetzt; out vec4 ton, sehen, neu; out vec2 stelle; out float himmel;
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
  ton = farbe; stelle = uv; sehen = sicht; neu = tausch; himmel = anteile.w;
  gl_Position = vec4(q.x * platz.x + platz.z, q.y * platz.y + platz.w, -q.z * tief, 1);
}`;

export const FARBE = `#version 300 es
precision highp float;
in vec3 n, ruhe, jetzt; in vec4 ton, sehen, neu; in vec2 stelle; in float himmel;
uniform sampler2D bild; uniform vec4 karten[8]; uniform float art, hell, glanz;
out vec4 aus;
const vec3 WARM = vec3(-.5, .62, .6), KUEHL = vec3(.75, .3, -.58), BLITZ = vec3(-.28, .36, .89);
// Zu lange Häute zwischen zwei Gliedern: wie weit sich die Haut in irgendeiner Richtung gegen die Ruhe dehnt
bool riss() {
  vec3 a = dFdx(ruhe), b = dFdy(ruhe), c = dFdx(jetzt), d = dFdy(jetzt);
  float aa = dot(a, a), ab = dot(a, b), bb = dot(b, b), cc = dot(c, c), cd = dot(c, d), dd = dot(d, d);
  float det = max(aa * bb - ab * ab, 1e-16), spur = (bb * cc - 2. * ab * cd + aa * dd) / det;
  float w = spur * .5 + sqrt(max(0., spur * spur * .25 - (cc * dd - cd * cd) / det));
  return w > 36.;
}
// Mischt die vier gemalten Ansichten. Die den Punkt am besten sieht, zählt fast allein, so bleibt das Gemalte scharf
vec4 ansichten(float unscharf) {
  vec4 w = sehen * sehen; w *= w; w *= w;
  vec3 c = ton.rgb * 1e-6; float s = 1e-6;
  for (int i = 0; i < 4; i++) {
    vec4 p = vec4(ruhe, 1);
    c += w[i] * texture(bild, vec2(dot(karten[i * 2], p), dot(karten[i * 2 + 1], p)), unscharf).rgb; s += w[i];
  }
  float klar = smoothstep(.08, .25, max(max(sehen.x, sehen.y), max(sehen.z, sehen.w)));
  return vec4(mix(ton.rgb, c / s, klar), ton.a);
}
// Gibt dem Gemalten eine neue Farbe. Was feiner ist als ein Fleck, also Falten, Nähte und Nieten, bleibt stehen
vec3 umgefaerbt(vec3 c) {
  const vec3 L = vec3(.35, .45, .2);
  float fein = (dot(c, L) + .03) / (dot(ansichten(4.).rgb, L) + .03);
  return mix(c, neu.rgb * clamp(fein, .35, 2.2), neu.a);
}
void main() {
  vec4 f = art > 1.5 ? ansichten(-.6) : art > .5 ? vec4(texture(bild, stelle, -.4).rgb, 1) : ton;
  if (f.a < .5 || riss()) discard;
  if (art > 1.5 && neu.a > 0.) f.rgb = umgefaerbt(f.rgb);
  vec3 c = f.rgb, m = normalize(n);
  if (m.z < 0.) m = -m;
  float oben = max(c.r, max(c.g, c.b)), satt = oben - min(c.r, min(c.g, c.b));
  float glut = clamp((oben - .8) / .2, 0., 1.) * clamp((satt - .25) / .25, 0., 1.);
  float warm = clamp(dot(m, WARM), 0., 1.), kuehl = clamp(dot(m, KUEHL), 0., 1.);
  float schatten = mix(.3, 1., smoothstep(.1, .85, himmel));
  float rand = pow(1. - m.z, 3.);
  vec3 o = c * ((.5 + 1.05 * warm) * schatten * (1. - .55 * rand) * (1. - glut) + glut) * vec3(1.04, 1., .94) * hell;
  float stahl = glanz * (1. - smoothstep(.05, .3, satt / (oben + .05))); // nur Graues spiegelt
  float spiegel = smoothstep(-.35, .75, 2. * m.z * m.y + .35 * m.x); // der helle Himmel, den Stahl widerspiegelt
  o += c * stahl * schatten * (.55 * spiegel + 1.6 * pow(clamp(dot(m, BLITZ), 0., 1.), 22.));
  o += kuehl * kuehl * schatten * vec3(.08, .12, .18) * (.3 + c);
  aus = vec4(clamp(o, 0., 1.), 1);
}`;
