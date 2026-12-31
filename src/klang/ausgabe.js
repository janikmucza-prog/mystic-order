// Der Ausgang: ein Tonwerk für alles, Gesamtlautstärke, Ein und Aus. Browser erlauben Ton erst nach dem ersten Antippen.
const LAUT = 0.9;
const DICHT = 0.045; // Sekunden, in denen derselbe Klang nicht noch einmal beginnt
const zuletzt = {};
let werk = null; // { ctx, aus }
let an = true;

export function baueAusgang(ctx) {
  const aus = ctx.createGain();
  const presse = ctx.createDynamicsCompressor(); // hält viele Treffer auf einmal im Zaum
  aus.gain.value = LAUT;
  Object.entries({ threshold: -14, knee: 8, ratio: 14, attack: 0.002, release: 0.12 }).forEach(
    ([n, v]) => (presse[n].value = v),
  );
  aus.connect(presse).connect(ctx.destination);
  return { ctx, aus };
}

function wecke() {
  if (!an) return;
  try {
    werk ||= baueAusgang(new (window.AudioContext || window.webkitAudioContext)());
    if (werk.ctx.state !== 'running') werk.ctx.resume();
  } catch {
    an = false; // kein Ton in diesem Browser
  }
}

export const istAn = () => an;
export const laeuft = () => an && werk?.ctx.state === 'running';

// Nur die Einstellung, etwa beim Laden. Das Tonwerk startet erst beim ersten Antippen, vorher sperren es die Browser
export const stelle = (neu) => (an = neu);

export function schalte(neu) {
  an = neu;
  if (an) wecke();
  else werk?.ctx.suspend();
}

// name: woran derselbe Klang zu erkennen ist, klang: (k) => …, spaeter: Sekunden bis zum Beginn, laut: Anteil, seite: -1 links bis 1 rechts
export function spiele(name, klang, { spaeter = 0, laut = 1, seite = 0 } = {}) {
  if (!laeuft()) return;
  const { ctx } = werk;
  const t = ctx.currentTime + spaeter;
  if (t - (zuletzt[name] ?? -1) < DICHT) return;
  zuletzt[name] = t;
  const aus = ctx.createGain();
  aus.gain.value = laut;
  if (seite && ctx.createStereoPanner) {
    const richtung = ctx.createStereoPanner();
    richtung.pan.value = seite;
    aus.connect(richtung).connect(werk.aus);
  } else aus.connect(werk.aus);
  klang({ ctx, aus, t });
  setTimeout(() => aus.disconnect(), 4000 + spaeter * 1000);
}

// Klang, der bleibt, bis er ausgeblendet wird. bau: (k) => laufende Quellen. Gibt die Funktion zum Ausblenden zurück.
export function dauerklang(bau, blende) {
  const { ctx } = werk;
  const aus = ctx.createGain();
  const zieh = (von, nach) => {
    const t = ctx.currentTime;
    aus.gain.cancelScheduledValues(t);
    aus.gain.setValueAtTime(von, t);
    aus.gain.linearRampToValueAtTime(nach, t + blende);
  };
  zieh(0, 1);
  aus.connect(werk.aus);
  const quellen = bau({ ctx, aus, t: ctx.currentTime });
  return () => {
    zieh(aus.gain.value, 0);
    quellen.forEach((q) => q.stop(ctx.currentTime + blende));
    setTimeout(() => aus.disconnect(), blende * 1000 + 500);
  };
}

export function starteAusgabe() {
  for (const art of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(art, wecke, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) werk?.ctx.suspend();
    else wecke();
  });
}
