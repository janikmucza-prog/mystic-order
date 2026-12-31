// Erzeugt ein Gebiet aus einem Seed: Gelände, Hauptweg, Hindernisse, Monstergruppen.
import karten from '../../data/karten.json';
import monster from '../../data/monster.json';
import { abstand, streu, type Punkt } from '../core/mathe';
import { Zufall } from '../core/zufall';
import { erreichbar, type Raster } from './weg';

export const Boden = { Wasser: 0, Wiese: 1, Schlamm: 2, Salz: 3, Steg: 4 } as const;

export type ObjektArt = 'pfahlhaus' | 'pfosten' | 'salzfels' | 'wrack' | 'reuse' | 'fass' | 'schilf';
export interface Objekt extends Punkt {
  art: ObjektArt;
}
export interface Platz extends Punkt {
  art: keyof typeof monster.arten;
}

export interface Karte extends Raster {
  name: string;
  stufe: number;
  boden: Uint8Array;
  objekte: Objekt[];
  start: Punkt;
  ausgang: Punkt;
  plaetze: Platz[];
}

type Plan = (typeof karten)['brackwiesen'];

// Weiches Rauschen zwischen festen Streuwerten
function rauschen(x: number, y: number, seed: number): number {
  const i = Math.floor(x),
    j = Math.floor(y);
  const u = x - i,
    v = y - j;
  const a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  const h = (m: number, n: number) => streu(m + (seed % 991), n + (seed % 577));
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
}

function gelaende(n: number, seed: number): Uint8Array {
  const b = new Uint8Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const wasser = rauschen(i / 9, j / 9, seed) * 0.75 + rauschen(i / 3, j / 3, seed + 1) * 0.25;
      const salz = rauschen(i / 6, j / 6, seed + 2);
      const rand = Math.min(i, j, n - 1 - i, n - 1 - j) < 3;
      b[j * n + i] =
        rand || wasser < 0.33 ? Boden.Wasser : salz > 0.7 ? Boden.Salz : wasser < 0.4 ? Boden.Schlamm : Boden.Wiese;
    }
  return b;
}

// Garantierter Hauptweg vom Eingang zum Ausgang. Über Wasser führt ein Steg.
function hauptweg(z: Zufall, n: number, boden: Uint8Array, start: Punkt, ziel: Punkt): Set<number> {
  const weg = new Set<number>();
  const punkte = [start];
  for (let k = 1; k < 4; k++) {
    const x = start.x + ((ziel.x - start.x) * k) / 4 + z.ganz(-12, 12);
    const y = start.y + ((ziel.y - start.y) * k) / 4 + z.ganz(-12, 12);
    punkte.push({ x: Math.min(n - 6, Math.max(5, x)), y: Math.min(n - 6, Math.max(5, y)) });
  }
  punkte.push(ziel);
  for (let k = 0; k < punkte.length - 1; k++) {
    const a = punkte[k],
      b = punkte[k + 1];
    const schritte = Math.ceil(abstand(a, b) * 3);
    for (let t = 0; t <= schritte; t++) {
      const x = Math.floor(a.x + ((b.x - a.x) * t) / schritte);
      const y = Math.floor(a.y + ((b.y - a.y) * t) / schritte);
      for (let dy = -1; dy < 2; dy++)
        for (let dx = -1; dx < 2; dx++) {
          const f = (y + dy) * n + x + dx;
          weg.add(f);
          if (boden[f] === Boden.Wasser) boden[f] = Boden.Steg;
          else if (boden[f] !== Boden.Steg) boden[f] = Boden.Schlamm;
        }
    }
  }
  return weg;
}

function hindernisse(z: Zufall, n: number, boden: Uint8Array, weg: Set<number>): Objekt[] {
  const objekte: Objekt[] = [];
  const arten: [ObjektArt, number][] = [
    ['pfahlhaus', 14],
    ['wrack', 14],
    ['salzfels', 90],
    ['pfosten', 70],
    ['reuse', 30],
    ['fass', 30],
    ['schilf', 320],
  ];
  const belegt = new Set<number>(weg);
  for (const [art, anzahl] of arten) {
    for (let k = 0; k < anzahl; k++) {
      const i = z.ganz(4, n - 5),
        j = z.ganz(4, n - 5),
        f = j * n + i;
      if (belegt.has(f) || boden[f] === Boden.Wasser) continue;
      belegt.add(f);
      objekte.push({ art, x: i + 0.5, y: j + 0.5 });
    }
  }
  return objekte;
}

function raster(n: number, boden: Uint8Array, objekte: Objekt[]): Raster {
  const gesperrt = new Uint8Array(n * n);
  for (const o of objekte) if (o.art !== 'schilf') gesperrt[Math.floor(o.y) * n + Math.floor(o.x)] = 1;
  return {
    n,
    frei: (i, j) => i >= 0 && j >= 0 && i < n && j < n && !gesperrt[j * n + i] && boden[j * n + i] !== Boden.Wasser,
  };
}

// Gruppen mit gemischten Rollen, Schwärmer kommen in größeren Rudeln. Nie nahe am Eingang.
function besetze(z: Zufall, r: Raster, plan: Plan, start: Punkt, offen: Uint8Array): Platz[] {
  const plaetze: Platz[] = [];
  const arten = Object.keys(monster.arten) as Platz['art'][];
  for (let versuch = 0; versuch < 600 && plaetze.length < plan.monster; versuch++) {
    const mitte = { x: z.ganz(5, r.n - 6) + 0.5, y: z.ganz(5, r.n - 6) + 0.5 };
    if (abstand(mitte, start) < plan.freierRadius + 2 || !offen[Math.floor(mitte.y) * r.n + Math.floor(mitte.x)])
      continue;
    // Die ersten Gruppen stellen jede Art einmal
    const art = arten.find((a) => !plaetze.some((p) => p.art === a)) ?? z.wahl(arten);
    const [von, bis] = art === 'solekriecher' ? monster.arten[art].gruppe : plan.gruppe;
    const anzahl = z.ganz(von, bis);
    for (let k = 0, t = 0; k < anzahl && t < 60; t++) {
      const p = { x: mitte.x + z.zwischen(-2.5, 2.5), y: mitte.y + z.zwischen(-2.5, 2.5) };
      if (!offen[Math.floor(p.y) * r.n + Math.floor(p.x)] || abstand(p, start) < plan.freierRadius) continue;
      if (plaetze.some((q) => abstand(p, q) < 0.6)) continue;
      // Brecher und Schützen stehen nur in kleiner Zahl in einer Gruppe
      const rolle = art === 'solekriecher' || k < monster.arten[art].gruppe[1] ? art : 'solekriecher';
      plaetze.push({ ...p, art: rolle });
      k++;
    }
  }
  return plaetze;
}

export function erzeugeKarte(seed: number, name: keyof typeof karten = 'brackwiesen'): Karte {
  const plan = karten[name];
  const n = plan.groesse;
  for (let versuch = 0; versuch < 20; versuch++) {
    const z = new Zufall(seed + versuch * 7919);
    const start = { x: z.ganz(6, 14) + 0.5, y: n - z.ganz(6, 14) - 0.5 };
    const ausgang = { x: n - z.ganz(6, 14) - 0.5, y: z.ganz(6, 14) + 0.5 };
    const boden = gelaende(n, seed + versuch * 7919);
    const weg = hauptweg(z, n, boden, start, ausgang);
    const objekte = hindernisse(z, n, boden, weg);
    const r = raster(n, boden, objekte);
    const weit = abstand(start, ausgang) >= Math.hypot(n, n) * plan.ausgangMindestAnteil;
    const offen = erreichbar(r, start);
    if (!weit || !offen[Math.floor(ausgang.y) * n + Math.floor(ausgang.x)]) continue;
    const plaetze = besetze(z, r, plan, start, offen);
    return { ...r, name: plan.name, stufe: plan.stufe, boden, objekte, start, ausgang, plaetze };
  }
  throw new Error(`Kein gültiges Gebiet für Seed ${seed}`);
}
