// Große Schrift über dem Bild: Name des Ortes, Stufenaufstieg, Siege und einzigartige Funde. Kommt mehreres zugleich, wartet es.
const feld = document.getElementById('titel');
const DAUER = 2300; // Millisekunden, bis der nächste Titel an der Reihe ist
const warten = [];
let uhr = 0;

function zeigeNaechsten() {
  const naechster = warten.shift();
  uhr = naechster ? setTimeout(zeigeNaechsten, DAUER) : 0;
  if (!naechster) return;
  const [name, zusatz, art] = naechster;
  feld.className = art;
  feld.textContent = name;
  if (zusatz) feld.appendChild(document.createElement('small')).textContent = zusatz;
  feld.offsetWidth; // Neustart der Animation erzwingen
  feld.classList.add('an');
}

// Ein neuer Ort verdrängt alles, was noch wartet
export function zeigeTitel(name) {
  clearTimeout(uhr);
  warten.length = uhr = 0;
  warten.push([name, '', '']);
  zeigeNaechsten();
}

// art: 'aufstieg', 'sieg' oder 'fund', siehe css/basis.css
export function zeigeMoment(name, zusatz, art) {
  warten.push([name, zusatz, art]);
  if (!uhr) zeigeNaechsten();
}
