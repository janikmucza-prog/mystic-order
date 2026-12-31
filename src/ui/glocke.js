// Glockenschlag aus vier Teiltönen, ohne Klangdatei.
let ton;

export function schlageGlocke(hoehe) {
  try {
    ton ||= new (window.AudioContext || window.webkitAudioContext)();
    ton.resume();
    [1, 2.01, 2.76, 4.1].forEach((faktor, i) => {
      const o = ton.createOscillator(),
        g = ton.createGain(),
        t = ton.currentTime;
      o.frequency.value = hoehe * faktor;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16 / (i + 1), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6 / (i * 0.6 + 1));
      o.connect(g).connect(ton.destination);
      o.start(t);
      o.stop(t + 2.8);
    });
  } catch {}
}
