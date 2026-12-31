// Oberfläche der Klassenwahl: verbindet Halle, Tafel und Figurenliste.
import { klassen, WERTNAMEN, BAUMSTUFEN, HAUT, TUCH } from '../daten/klassen.js';
import { figurenliste } from '../spiel/klassenwahl.js';
import { schlageGlocke } from './glocke.js';

const $ = (id) => document.getElementById(id);
const NAMEN = 'Vael,Orsina,Theck,Mirrow,Isolde,Karn,Yselt,Brannoc,Nevra,Oswin,Tamsel,Rhun,Edda,Corvan'.split(',');
const HOECHST = [35, 35, 35, 35, 65, 40];
const TOENE = [98, 147, 131, 165, 196, 220];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

let speicher;
try {
  speicher = window.localStorage;
} catch {}
const figuren = figurenliste(speicher);
let halle,
  ton = false,
  stand = { n: 0, baum: klassen.map(() => 0), farben: klassen.map((k) => [k.haut, k.tuch]), name: '', hardcore: false };

const druecke = (el, an) => el.setAttribute('aria-pressed', an);

function baueTafel() {
  $('namen').innerHTML = klassen.map((k) => `<button>${k.name}</button>`).join('');
  $('werte').innerHTML = WERTNAMEN.map((w) => `<div><span>${w}</span><strong></strong><i></i></div>`).join('');
  $('werte').children[4].style.setProperty('--f', '#8e231c');
  $('werte').children[5].style.setProperty('--f', '#2d6970');
  $('reiter').innerHTML = '<button role="tab"></button>'.repeat(3);
  const muster = (liste, was) =>
    liste.map(([n, f]) => `<button type="button" style="--f:${f}" aria-label="${was} ${n}"></button>`).join('');
  $('haut').innerHTML = muster(HAUT, 'Haut');
  $('tuch').innerHTML = muster(TUCH, 'Tuch');
}

function zeige() {
  const k = klassen[stand.n],
    b = stand.baum[stand.n],
    [haut, tuch] = stand.farben[stand.n];
  $('klasse').textContent = k.name;
  $('rolle').textContent = `${k.rolle}. ${k.anspruch}.`;
  $('herkunft').innerHTML = `${k.amt} <span>${k.geheimnis}</span>`;
  [...$('namen').children].forEach((el, i) => druecke(el, i === stand.n));
  [...$('werte').children].forEach((el, i) => {
    el.children[1].textContent = k.werte[i];
    el.children[2].style.setProperty('--w', `${(k.werte[i] / HOECHST[i]) * 100}%`);
  });
  [...$('reiter').children].forEach((el, i) => {
    el.textContent = k.baeume[i].name;
    el.setAttribute('aria-selected', i === b);
  });
  $('baum').innerHTML = `<p>${k.baeume[b].text}</p><ol>${k.baeume[b].faehigkeiten
    .map((f, i) => `<li><b title="ab Stufe ${BAUMSTUFEN[i]}">${BAUMSTUFEN[i]}</b>${f}</li>`)
    .join('')}</ol>`;
  [...$('haut').children].forEach((el, i) => druecke(el, i === haut));
  [...$('tuch').children].forEach((el, i) => druecke(el, i === tuch));
  druecke($('hardcore'), stand.hardcore);
  $('liste').textContent = `Figuren ${figuren.alle().length}/8`;
}

function faerbeAlle() {
  klassen.forEach((_, i) => halle?.faerbe(i, HAUT[stand.farben[i][0]][1], TUCH[stand.farben[i][1]][1]));
  neuZeichnen();
}

// Feine Bildkörnung über der Halle
function baueKorn() {
  const l = document.createElement('canvas'),
    g = l.getContext('2d');
  l.width = l.height = 180;
  const b = g.createImageData(180, 180);
  for (let i = 0; i < b.data.length; i += 4) {
    b.data[i] = b.data[i + 1] = b.data[i + 2] = Math.random() * 255;
    b.data[i + 3] = 17;
  }
  g.putImageData(b, 0, 0);
  $('korn').style.backgroundImage = `url(${l.toDataURL()})`;
}

const neuZeichnen = () => ruhig.matches && halle?.zeichne(0, true);

function waehle(n) {
  n = (n + klassen.length) % klassen.length;
  if (n !== stand.n) {
    stand.n = n;
    halle?.waehle(n);
    zeige();
    neuZeichnen();
  }
  if (ton) schlageGlocke(TOENE[n]);
}

function oeffne(titel, text) {
  $('ftitel').textContent = titel;
  $('ftext').textContent = text;
  $('fliste').replaceChildren(
    ...figuren.alle().map((f, platz) => {
      const li = document.createElement('li'),
        wer = document.createElement('div'),
        was = document.createElement('small'),
        weg = document.createElement('button');
      wer.textContent = f.name;
      const klasse = klassen.find((k) => k.id === f.klasse)?.name ?? '';
      was.textContent = `${klasse}, Stufe ${f.stufe}${f.hardcore ? ', Hardcore' : ''}`;
      wer.append(was);
      weg.textContent = 'Löschen';
      weg.onclick = () => {
        if (!weg.dataset.sicher) {
          weg.dataset.sicher = '1';
          weg.textContent = 'Wirklich?';
          return;
        }
        figuren.loesche(platz);
        zeige();
        zeigeListe();
      };
      li.append(wer, weg);
      return li;
    }),
  );
  $('fenster').classList.add('offen');
  $('fzu').focus();
}
const schliesse = () => $('fenster').classList.remove('offen');
const zeigeListe = () =>
  oeffne('Deine Figuren', figuren.alle().length ? 'Gespeichert in diesem Browser.' : 'Noch keine Figur erweckt.');

function erwecke(e) {
  e.preventDefault();
  const k = klassen[stand.n],
    [haut, tuch] = stand.farben[stand.n],
    { hardcore } = stand,
    name = $('name').value.trim();
  const fehler = figuren.erwecke({ name, klasse: k.id, haut, tuch, hardcore });
  $('fehler').textContent = fehler;
  if (fehler) return;
  if (ton) schlageGlocke(65);
  $('name').blur();
  stand.name = $('name').value = '';
  stand.hardcore = false;
  zeige();
  oeffne(
    `${name} ist erwacht`,
    `${k.name}${hardcore ? ', Hardcore: Der Tod ist endgültig' : ''}. Die Vorschau endet hier, im Spiel beginnt nun Akt 1 in der Salzmarsch.`,
  );
}

function verdrahte() {
  [...$('namen').children].forEach((el, i) => (el.onclick = () => waehle(i)));
  [...$('reiter').children].forEach(
    (el, i) =>
      (el.onclick = () => {
        stand.baum[stand.n] = i;
        zeige();
      }),
  );
  ['haut', 'tuch'].forEach((art, q) =>
    [...$(art).children].forEach(
      (el, i) =>
        (el.onclick = () => {
          stand.farben[stand.n][q] = i;
          zeige();
          faerbeAlle();
        }),
    ),
  );
  $('hardcore').onclick = () => {
    stand.hardcore = !stand.hardcore;
    zeige();
  };
  $('ton').onclick = () => {
    ton = !ton;
    druecke($('ton'), ton);
    $('ton').textContent = ton ? 'Ton an' : 'Ton aus';
    if (ton) schlageGlocke(TOENE[stand.n]);
  };
  $('name').oninput = () => {
    stand.name = $('name').value;
    $('fehler').textContent = '';
  };
  $('zufall').onclick = () => {
    const andere = NAMEN.filter((n) => n !== stand.name);
    stand.name = $('name').value = andere[Math.floor(Math.random() * andere.length)];
    $('fehler').textContent = '';
  };
  $('liste').onclick = zeigeListe;
  $('fzu').onclick = schliesse;
  $('fenster').onclick = (e) => e.target === $('fenster') && schliesse();
  $('erwecken').onsubmit = erwecke;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') schliesse();
    if ($('fenster').classList.contains('offen') || e.target.id === 'name') return;
    if (e.key === 'ArrowRight') waehle(stand.n + 1);
    if (e.key === 'ArrowLeft') waehle(stand.n - 1);
  });
  let start = null;
  $('bild').onpointerdown = (e) => (start = e.clientX);
  $('bild').onpointerup = (e) => {
    if (start === null) return;
    const weg = e.clientX - start,
      r = $('bild').getBoundingClientRect();
    start = null;
    if (Math.abs(weg) > 60) return waehle(stand.n + (weg < 0 ? 1 : -1));
    const n = halle?.trifft((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) ?? -1;
    if (n >= 0) waehle(n);
  };
}

async function starteHalle() {
  try {
    const [{ baueHalle }, { mauerTex }] = await Promise.all([
      import('../grafik/klassenhalle.js'),
      import('../grafik/texturen.js'),
    ]);
    document.body.style.setProperty('--stein', `url(${mauerTex.toDataURL('image/jpeg', 0.7)})`);
    const h = await baueHalle(
      $('bild'),
      klassen.map((k) => k.id),
      (n) => ($('laden').textContent = `Die Halle wird erleuchtet … ${n} von ${klassen.length}`),
    );
    halle = h;
    h.waehle(stand.n);
    faerbeAlle();
    new ResizeObserver(() => {
      h.passeAn();
      h.zeichne(performance.now() / 1000, ruhig.matches);
    }).observe($('halle'));
    h.passeAn();
    h.zeichne(0, true);
    $('laden').textContent = '';
    let zuletzt = 0;
    // 30 Bilder je Sekunde genügen und schonen den Akku
    requestAnimationFrame(function bild(t) {
      requestAnimationFrame(bild);
      if (ruhig.matches || t - zuletzt < 30) return;
      zuletzt = t;
      h.zeichne(t / 1000);
    });
  } catch (e) {
    console.error(e);
    $('laden').textContent = 'Die 3D-Halle konnte nicht geladen werden. Die Auswahl funktioniert trotzdem.';
  }
}

function starte(alt) {
  if (alt?.farben && klassen[alt.n]) stand = alt;
  $('name').value = stand.name;
  halle?.waehle(stand.n);
  zeige();
  faerbeAlle();
}

baueTafel();
baueKorn();
verdrahte();
starte();
// Nur in der Artefakt-Vorschau vorhanden: Eingaben überstehen dort eine neue Fassung
const hot = window.claude?.hot;
hot?.snapshot?.(() => stand);
hot?.ready ? hot.ready(starte) : starte(hot?.data);
starteHalle();
