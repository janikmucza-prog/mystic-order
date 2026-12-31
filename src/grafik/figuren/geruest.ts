// Gemeinsames Gerüst aller Figuren. Jede Figur ist ein Bauplan mit gleichem Anschluss.
import { T, gelenk, glied, type Teil } from './werkzeug';

export interface Masse {
  huefte: number;
  beinAbstand: number;
  beinDicke: [number, number];
  neigung: number;
  kopf: [number, number];
  schulter: number;
  armLaenge: [number, number];
  armDicke: [number, number];
  armWinkel: number;
  groesse: number;
}

export interface Bauplan {
  masse: Masse;
  stoffe: { oberschenkel: T.Material; unterschenkel: T.Material; oberarm: T.Material; unterarm: T.Material };
  fuss(bein: T.Group[], seite: number): void;
  rumpf(brust: Teil): void;
  kopf(kopf: Teil): void;
  arm(arm: T.Group[], seite: number): void;
  waffe(griff: Teil): void;
  extras?(teile: { brust: Teil; koerper: Teil; arme: T.Group[][] }): void;
}

export interface Modell {
  wurzel: T.Group;
  beine: T.Group[][];
  arme: T.Group[][];
  brust: T.Group;
  koerper: T.Group;
  huefte: number;
}

export function baue(plan: Bauplan): Modell {
  const m = plan.masse;
  const wurzel = new T.Group();
  const koerper = gelenk(wurzel, 0, m.huefte, 0);
  const beine = [-1, 1].map((s) => {
    const l = glied(
      koerper,
      [s * m.beinAbstand, 0, 0],
      [0.45, 0.43],
      m.beinDicke,
      plan.stoffe.oberschenkel,
      plan.stoffe.unterschenkel,
    );
    plan.fuss(l, s);
    return l;
  });
  const brust = gelenk(koerper, 0, 0, 0);
  brust.rotation.x = m.neigung;
  plan.rumpf(brust);
  plan.kopf(gelenk(brust, 0, m.kopf[0], m.kopf[1]));
  const arme = [-1, 1].map((s) => {
    const a = glied(
      brust,
      [s * m.schulter, 0.6, 0],
      m.armLaenge,
      m.armDicke,
      plan.stoffe.oberarm,
      plan.stoffe.unterarm,
    );
    a[0].rotation.z = s * m.armWinkel;
    plan.arm(a, s);
    return a;
  });
  const griff = gelenk(arme[0][2], 0, -0.06, 0.01);
  griff.rotation.x = Math.PI / 2.2;
  plan.waffe(griff);
  plan.extras?.({ brust, koerper, arme });
  wurzel.scale.setScalar(m.groesse);
  return { wurzel, beine, arme, brust, koerper, huefte: m.huefte };
}
