// Gemeinsames Gerüst aller Figuren. Jede Figur ist ein Bauplan mit gleichem Anschluss:
// { masse, bein(teile), fuss(teile), rumpf(brust, teile), kopf(kopf, teile), arm(teile), extras(teile), waffe(griff, teile) }
import { T, joint, muscle } from './werkzeug.js';

export function baue(plan) {
  const m = plan.masse;
  const root = new T.Group();
  const body = joint(root, 0, m.huefte, 0);
  const stoff = plan.stoffe();
  const legs = [-1, 1].map((s) => {
    const l = muscle(
      body,
      s * m.beinAbstand,
      0,
      0,
      0.45,
      0.43,
      ...m.beinDicke,
      stoff.oberschenkel,
      stoff.unterschenkel,
    );
    plan.fuss({ s, bein: l, stoff });
    return l;
  });
  const chest = joint(body, 0, 0, 0);
  chest.rotation.x = m.neigung;
  plan.rumpf(chest, { stoff, body });
  const kopf = joint(chest, 0, m.kopf[0], m.kopf[1]);
  plan.kopf(kopf, { stoff });
  const arms = [-1, 1].map((s) => {
    const a = muscle(
      chest,
      s * m.schulter,
      0.6,
      0,
      m.armLaenge[0],
      m.armLaenge[1],
      ...m.armDicke,
      stoff.oberarm,
      stoff.unterarm,
    );
    a[0].rotation.z = s * m.armWinkel;
    plan.arm({ s, arm: a, stoff });
    return a;
  });
  const griff = joint(arms[0][2], 0, -0.06, 0.01);
  griff.rotation.x = Math.PI / 2.2;
  plan.waffe(griff, { stoff });
  plan.extras({ stoff, chest, body, arms, legs, kopf });
  root.scale.setScalar(m.groesse);
  root.userData = { legs, arms, chest, body, kopf, base: m.huefte };
  return root;
}
