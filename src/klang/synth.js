// Bausteine für erzeugte Klänge, ohne Klangdateien. Kleine Lautsprecher geben unter 200 Hz kaum etwas wieder: Tiefes braucht Obertöne.
// k: { ctx, aus, t }, also Tonwerk, Ausgang und Beginn in Sekunden.
const LEISE = 0.0001;
const LANG = 7; // Sekunden Rauschen, lang genug, dass man die Wiederholung nicht heraushört
const rauschen = new WeakMap(); // Tonwerk -> Rauschen

function rauschband(ctx) {
  if (!rauschen.has(ctx)) {
    const b = ctx.createBuffer(1, ctx.sampleRate * LANG, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    rauschen.set(ctx, b);
  }
  return rauschen.get(ctx);
}

// Lautstärke: steigt in anstieg Sekunden auf laut und verklingt bis zum Ende
function huelle({ ctx, aus }, t, { dauer, laut, anstieg = 0.004 }) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(LEISE, t);
  g.gain.exponentialRampToValueAtTime(laut, t + anstieg);
  g.gain.exponentialRampToValueAtTime(LEISE, t + dauer);
  g.connect(aus);
  return g;
}

function gleite(wert, t, von, nach, dauer) {
  wert.setValueAtTime(von, t);
  if (nach && nach !== von) wert.exponentialRampToValueAtTime(nach, t + dauer);
}

function filtere(ctx, t, { filter = 'bandpass', von, nach, q = 1, dauer }) {
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  gleite(f.frequency, t, von, nach, dauer);
  return f;
}

// spaeter: Sekunden nach dem Beginn.
// Gefiltertes Rauschen: Luft, Aufschlag, Gischt. von und nach: Filterfrequenz am Anfang und Ende
export function rausche(k, o) {
  const t = k.t + (o.spaeter || 0);
  const q = k.ctx.createBufferSource();
  q.buffer = rauschband(k.ctx);
  q.loop = true;
  q.connect(filtere(k.ctx, t, o)).connect(huelle(k, t, o));
  q.start(t, Math.random() * 0.9);
  q.stop(t + o.dauer + 0.02);
}

// Ein Ton, der von einer Höhe zur anderen gleitet. beben: [Schwingungen je Sekunde, Anteil], formant: Filter dahinter
export function toene(k, o) {
  const t = k.t + (o.spaeter || 0);
  const q = k.ctx.createOscillator();
  q.type = o.welle || 'sine';
  gleite(q.frequency, t, o.von, o.nach, o.dauer);
  if (o.beben) {
    const b = k.ctx.createOscillator();
    const g = k.ctx.createGain();
    b.frequency.value = o.beben[0];
    g.gain.value = o.von * o.beben[1];
    b.connect(g).connect(q.frequency);
    b.start(t);
    b.stop(t + o.dauer + 0.02);
  }
  const h = huelle(k, t, o);
  if (o.formant) q.connect(filtere(k.ctx, t, { dauer: o.dauer, ...o.formant })).connect(h);
  else q.connect(h);
  q.start(t);
  q.stop(t + o.dauer + 0.02);
}

// Dauerndes Rauschen, das langsam an- und abschwillt: Wind, Wasser, ferne Brandung. Läuft, bis der Rückgabewert gestoppt wird.
// wogen: [Sekunden je Welle, Anteil], zug: um so viel Hertz wandert der Filter dabei mit
export function wehe(k, { laut, wogen: [dauer, anteil], zug = 0, ...o }) {
  const { ctx, aus, t } = k;
  const q = ctx.createBufferSource();
  q.buffer = rauschband(ctx);
  q.loop = true;
  const f = filtere(ctx, t, { ...o, dauer: 0 });
  const g = ctx.createGain();
  g.gain.value = laut;
  const welle = ctx.createOscillator();
  welle.frequency.value = 1 / dauer;
  for (const [ziel, weite] of [
    [g.gain, laut * anteil],
    [f.frequency, zug],
  ]) {
    const w = ctx.createGain();
    w.gain.value = weite;
    welle.connect(w).connect(ziel);
  }
  q.connect(f).connect(g).connect(aus);
  q.start(t, Math.random() * LANG);
  welle.start(t);
  return [q, welle];
}
