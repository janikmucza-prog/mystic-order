// Malt einen Mauerblock: zwei sichtbare Seiten und die Oberseite.
import { ISO_B, ISO_H, iso } from '../kern/leinwand.js';

const NIEDRIG = 12; // Mauern vor einem Raum, damit sie nichts verdecken

function maleSeite(g, x, y, steigung, h, textur, dunkel, versatz, verlauf) {
  g.save();
  g.transform(ISO_B / 2 / 128, (steigung * ISO_H) / 2 / 128, 0, 1, x, y);
  g.translate(-versatz, 0);
  g.fillStyle = g.createPattern(textur, 'repeat');
  g.fillRect(versatz, 0, 129, h);
  g.fillStyle = `rgba(0,0,0,${dunkel})`;
  g.fillRect(versatz, 0, 129, h);
  if (verlauf) {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, 'rgba(0,0,0,.35)');
    q.addColorStop(0.3, 'rgba(0,0,0,0)');
    q.addColorStop(1, 'rgba(0,0,0,.75)');
    g.fillStyle = q;
    g.fillRect(versatz, 0, 129, h);
  }
  g.restore();
}

function maleOberseite(g, i, j, x, y, h, textur) {
  g.save();
  g.beginPath();
  g.moveTo(x, y - h);
  g.lineTo(x + ISO_B / 2 + 0.5, y + ISO_H / 2 - h);
  g.lineTo(x, y + ISO_H - h + 0.5);
  g.lineTo(x - ISO_B / 2 - 0.5, y + ISO_H / 2 - h);
  g.clip();
  g.transform(ISO_B / 2 / 128, ISO_H / 2 / 128, -ISO_B / 2 / 128, ISO_H / 2 / 128, 0, -h);
  for (const farbe of [g.createPattern(textur, 'repeat'), 'rgba(0,0,0,.55)']) {
    g.fillStyle = farbe;
    g.fillRect(i * 128 - 2, j * 128 - 2, 132, 132);
  }
  g.restore();
}

export function maleMauer(g, i, j, niedrig, hoehe, texturen) {
  const [x, y] = iso(i, j);
  const h = niedrig ? NIEDRIG : hoehe;
  const { mauer, boden } = texturen;
  maleSeite(g, x - ISO_B / 2, y + ISO_H / 2 - h, 1, h, mauer, 0.08, (i * 128) % 512, !niedrig);
  maleSeite(g, x, y + ISO_H - h, -1, h, mauer, 0.45, (j * 128) % 512, !niedrig);
  maleOberseite(g, i, j, x, y, h, boden);
}
