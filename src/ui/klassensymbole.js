// Leuchtende Zeichen für die Klassenfähigkeiten und Symbole ihrer Waffen: [Farbe, Linien, Fläche].
const ZEICHEN = {
  droehnhieb: ['#e8b56a', 'M26 84L56 40M12 74L22 78M70 70L84 76M62 80L68 90', 'M40 18L78 40L66 58L30 36Z'],
  grundton: [
    '#f0c36a',
    'M20 40Q10 52 18 66M76 40Q86 52 78 66M48 70V80',
    'M48 14Q64 20 64 46L72 64H24L32 46Q32 20 48 14Z',
  ],
  glutbeschlag: ['#ff8a2a', 'M24 84L70 16M36 82Q28 66 42 56M58 74Q50 58 64 46', 'M70 12L78 20L38 70L30 62Z'],
  frostgischt: ['#8fd8f0', 'M14 80L44 50M20 60L34 46M36 84L52 68', 'M84 12L74 52L56 60L40 44L46 24Z'],
  siedestrahl: ['#f2e6cc', 'M20 84Q10 62 28 50T30 14M48 84Q38 62 56 50T58 14M76 84Q66 62 80 50T80 18', ''],
  ebbeschritt: [
    '#6fc4c8',
    'M10 66Q24 50 38 66T66 66T90 62M10 82Q24 66 38 82T66 82T90 78M30 40L14 28L30 16',
    'M44 20H82V36H44Z',
  ],
  doppelbolzen: ['#d8c08a', 'M14 70L70 14M30 84L86 28', 'M70 10L84 10L74 26ZM88 24V40L74 34Z'],
  schlingfalle: [
    '#8fb356',
    'M48 84C10 80 12 30 48 28C82 28 80 70 50 68C28 66 32 44 48 46M20 40L10 32M74 40L86 32M24 74L14 84M74 70L86 80',
    '',
  ],
  giftspitze: ['#a6d048', 'M14 84L56 40M30 82Q26 88 30 92M50 66Q46 74 50 78', 'M84 12L74 48L62 44L50 32L48 20Z'],
  stechwolke: [
    '#d9b04a',
    'M24 30L30 36M66 22L72 30M46 52L54 56M22 66L28 60M72 62L78 68M48 80L54 74',
    'M28 40L38 44L32 52ZM62 34L74 38L66 46ZM42 60L54 64L46 72ZM40 20L50 22L44 30Z',
  ],
  larvendiener: [
    '#d8d0a0',
    'M16 62Q22 36 36 52T58 50T82 36M24 72L22 82M40 68L40 80M58 64L60 76M74 52L80 62',
    'M80 24A11 11 0 1 1 79 24Z',
  ],
  harteschale: [
    '#b89a5a',
    'M48 14V84M22 40Q48 52 74 40M22 58Q48 70 74 58',
    'M48 10Q80 20 78 50Q74 78 48 90Q22 78 18 50Q16 20 48 10Z',
  ],
  kreuzschnitt: ['#dfe9ef', 'M14 14Q52 40 84 84M82 14Q44 40 12 84', 'M48 38L58 48L48 58L38 48Z'],
  trugbild: ['#b9c6e0', 'M60 18Q80 26 78 52Q74 76 58 84', 'M46 12Q18 16 20 48Q24 78 46 86Z'],
  splitterwurf: [
    '#cfe2ea',
    'M12 84L30 66M12 60L24 54M36 88L42 76',
    'M84 12L66 44L54 34ZM56 48L42 70L34 58ZM86 48L74 74L64 64ZM44 14L36 36L26 26Z',
  ],
  funkenbahn: ['#b3a6ff', 'M10 78L34 54L30 40L58 34L54 20L86 12M58 34L76 52L70 66L86 84', ''],
  druckpunkt: [
    '#9c86e8',
    'M48 10V28M48 86V68M10 48H28M86 48H68M22 22L34 34M74 22L62 34M22 74L34 62M74 74L62 62',
    'M48 36A12 12 0 1 1 47 36Z',
  ],
  omen: ['#c08ae0', 'M10 48Q48 12 86 48Q48 84 10 48ZM48 6V14M22 14L28 22M74 14L68 22', 'M48 34A14 14 0 1 1 47 34Z'],
  hammer: ['#a9adb2', 'M20 86L54 40', 'M36 20L52 8L84 34L70 52Z'],
  armbrust: ['#b08a54', 'M18 80L72 26M22 28Q60 14 74 24Q86 40 70 78M22 28L70 78', 'M12 78L22 88L34 72L26 64Z'],
  klingen: ['#cfdbe2', 'M16 84L26 74M80 84L70 74', 'M22 70L80 10L74 30L30 78ZM74 70L16 10L22 30L66 78Z'],
  stab: ['#a5814e', 'M22 88L62 26M62 26Q54 8 72 8Q88 12 80 28', 'M70 14A8 8 0 1 1 69 14Z'],
};

// Malt das Zeichen, falls es eines gibt
export function maleZeichen(x, name) {
  const z = ZEICHEN[name];
  if (!z) return false;
  const [farbe, linien, flaeche] = z;
  x.save();
  x.lineCap = x.lineJoin = 'round';
  x.shadowColor = farbe;
  x.shadowBlur = 12;
  if (flaeche) {
    const v = x.createLinearGradient(20, 10, 76, 90);
    v.addColorStop(0, farbe);
    v.addColorStop(1, '#2a221a');
    x.fillStyle = v;
    x.fill(new Path2D(flaeche));
  }
  x.strokeStyle = farbe;
  x.lineWidth = 5;
  x.stroke(new Path2D(linien));
  x.restore();
  return true;
}
