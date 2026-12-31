// Was an einem Ort im Hintergrund zu hören ist, je Levelthema.
//   dauernd: Rauschen, das immer läuft (Angaben für wehe in klang/synth.js)
//   laute: [Name aus klang/umgebung.js, Sekunden Pause von, bis, Lautstärke]
const wind = (laut, von = 420) => ({ von, q: 1.4, laut, wogen: [11, 0.55], zug: von * 0.35 });
const tief = (laut) => ({ filter: 'lowpass', von: 260, q: 0.6, laut, wogen: [17, 0.3] });
const wasser = (laut) => ({ von: 720, q: 0.7, laut, wogen: [4.6, 0.6], zug: 160 });

export const ORTE = {
  dorf: {
    dauernd: [wasser(0.016), wind(0.011, 360)],
    laute: [
      ['plaetschern', 2.5, 7, 0.5],
      ['knarren', 9, 22, 0.3],
      ['unke', 8, 19, 0.3],
      ['grille', 4, 12, 0.22],
    ],
  },
  gruft: {
    dauernd: [tief(0.05), wind(0.012, 300)],
    laute: [
      ['tropfen', 1.8, 6.5, 0.5],
      ['stoehnen', 16, 38, 0.42],
      ['windstoss', 11, 26, 0.36],
      ['geroell', 14, 34, 0.32],
    ],
  },
  hoehle: {
    dauernd: [tief(0.055), wind(0.008, 260)],
    laute: [
      ['tropfen', 1.4, 5, 0.5],
      ['geroell', 10, 26, 0.34],
      ['stoehnen', 24, 55, 0.36],
    ],
  },
  stollen: {
    dauernd: [tief(0.05), wind(0.01, 520)],
    laute: [
      ['tropfen', 3, 9, 0.4],
      ['knistern', 4, 11, 0.32],
      ['geroell', 9, 24, 0.36],
      ['grollen', 24, 50, 0.4],
    ],
  },
  hof: {
    dauernd: [wasser(0.012), wind(0.014)],
    laute: [
      ['tropfen', 2, 7, 0.45],
      ['stoehnen', 22, 48, 0.36],
      ['plaetschern', 5, 14, 0.4],
    ],
  },
  marsch: {
    dauernd: [wind(0.022), wasser(0.007)],
    laute: [
      ['unke', 5, 14, 0.34],
      ['grille', 3, 9, 0.24],
      ['blubbern', 9, 22, 0.32],
      ['windstoss', 10, 24, 0.34],
    ],
  },
  kruste: {
    dauernd: [wind(0.022, 560)],
    laute: [
      ['knistern', 2.5, 8, 0.36],
      ['windstoss', 8, 20, 0.4],
      ['blubbern', 9, 22, 0.3],
    ],
  },
  wald: {
    dauernd: [wind(0.018, 640)],
    laute: [
      ['ast', 8, 21, 0.34],
      ['knarren', 7, 18, 0.34],
      ['grille', 4, 12, 0.2],
      ['stoehnen', 34, 70, 0.26],
    ],
  },
  strand: {
    dauernd: [{ von: 560, q: 0.6, laut: 0.034, wogen: [7.5, 0.75], zug: 200 }, wind(0.02, 520)],
    laute: [
      ['knarren', 8, 20, 0.34],
      ['windstoss', 7, 17, 0.42],
    ],
  },
  turm: {
    dauernd: [tief(0.045), wasser(0.012)],
    laute: [
      ['tropfen', 2, 7, 0.45],
      ['knarren', 14, 32, 0.28],
      ['grollen', 20, 44, 0.36],
    ],
  },
  lauge: {
    dauernd: [tief(0.055)],
    laute: [
      ['blubbern', 2.5, 7, 0.45],
      ['grollen', 16, 36, 0.42],
      ['tropfen', 4, 11, 0.36],
    ],
  },
  leib: {
    dauernd: [tief(0.06)],
    laute: [
      ['herz', 1.5, 1.6, 0.42],
      ['blubbern', 6, 15, 0.36],
      ['stoehnen', 26, 55, 0.32],
    ],
  },
};
