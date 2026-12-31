// Die Halle der Klassenwahl: Raum, Licht, glühender Riss und die sechs Figuren darum.
import { rnd } from '../kern/mathe.js';
import { bodenTex, mauerTex } from './texturen.js';
import { T } from './figuren/buehne.js';
import { baueKlasse, faerbeKlasse, stelle } from './figuren/klassen/verzeichnis.js';
import { verschmelze } from './figuren/verschmelzen.js';
import { schattenbild } from './schattenbilder.js';

const PLAETZE = [
  [-1.95, 0.35],
  [-1.5, -0.75],
  [-0.88, -1.6],
  [0.88, -1.6],
  [1.5, -0.75],
  [1.95, 0.35],
];
const VORN = [0, 1.75];
const BILDHOEHE = 620; // innere Auflösung: leicht grob wie vorgerenderte Bilder

const stein = (leinwand, x, y, farbe) => {
  const t = new T.CanvasTexture(leinwand);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(x, y);
  t.anisotropy = 4;
  return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.05, roughness: 0.92, color: farbe });
};

function baueRaum(s) {
  const boden = new T.Mesh(new T.PlaneGeometry(18, 14), stein(bodenTex, 3.2, 2.6, 0x343c3d));
  boden.rotation.x = -Math.PI / 2;
  const wand = new T.Mesh(new T.PlaneGeometry(18, 9), stein(mauerTex, 4, 2.4, 0x59686a));
  wand.position.set(0, 4.5, -4.2);
  s.add(boden, wand);
  const saeule = stein(mauerTex, 1.2, 3, 0x66777a);
  [-1, 1].forEach((q) =>
    [
      [2.55, -3.4],
      [3.7, -0.6],
    ].forEach(([x, z]) => {
      const schaft = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, 7, 10), saeule);
      schaft.position.set(q * x, 3.5, z);
      const fuss = new T.Mesh(new T.CylinderGeometry(0.52, 0.6, 0.4, 10), saeule);
      fuss.position.set(q * x, 0.2, z);
      s.add(schaft, fuss);
    }),
  );
}

// Ringfenster aus sechs Segmenten, das sechste fehlt. Dahinter der Schatten des Geheimnisses.
function baueFenster(s) {
  const f = new T.Group();
  f.position.set(0, 3.55, -4.12);
  const licht = new T.Mesh(new T.CircleGeometry(1.02, 48), new T.MeshBasicMaterial({ color: 0x7da39c }));
  const metall = new T.MeshStandardMaterial({ color: 0x3a4f49, metalness: 0.6, roughness: 0.55 });
  f.add(licht);
  for (let k = 0; k < 5; k++) {
    const g = new T.TorusGeometry(1.16, 0.13, 10, 18, 0.93);
    const o = new T.Mesh(g, metall);
    o.rotation.z = Math.PI / 2 - (k + 1) * 1.047 + 0.058;
    o.position.z = 0.05;
    f.add(o);
  }
  const bild = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  bild.position.z = 0.02;
  f.add(bild);
  s.add(f);
  return bild;
}

function baueRiss(s) {
  const form = (breite, y, stoff) => {
    const p = [],
      n = 120;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        z = -2.6 + t * 7.2,
        mitte =
          Math.sin(t * 9 + 1) * 0.1 + Math.sin(t * 23) * 0.05 + Math.sin(t * 61) * 0.02 + (rnd(k, 3) - 0.5) * 0.035,
        b = breite * (0.25 + Math.sin(t * 3.0 + 0.1) * 0.8) * (0.62 + Math.sin(t * 31 + 2) * 0.25 + rnd(k, 4) * 0.4);
      p.push([mitte - b, z, mitte + b]);
    }
    const g = new T.BufferGeometry(),
      v = [];
    for (let k = 0; k < n; k++) {
      const [a, z, b] = p[k],
        [c, w, d] = p[k + 1];
      v.push(a, y, z, c, y, w, b, y, z, b, y, z, c, y, w, d, y, w);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    s.add(new T.Mesh(g, stoff));
  };
  const glut = new T.MeshBasicMaterial({ color: 0xe07a1c, side: T.DoubleSide });
  form(0.17, 0.004, new T.MeshBasicMaterial({ color: 0x0a0604, side: T.DoubleSide }));
  form(0.06, 0.008, glut);
  form(0.018, 0.012, new T.MeshBasicMaterial({ color: 0xffb04a, side: T.DoubleSide }));
  return glut;
}

function baueLicht(s, gl) {
  // kleine Umgebung, damit Metall und Glas etwas zu spiegeln haben
  const u = new T.Scene();
  u.background = new T.Color(0x07090a);
  [
    [0xffb060, -4, 1, 4, 2, 3],
    [0x54777c, 3, 4, -4, 3, 3],
    [0xd07020, 0, -3, 3, 4, 1.5],
  ].forEach(([c, x, y, z, b, h]) => {
    const m = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    u.add(m);
  });
  s.environment = new T.PMREMGenerator(gl).fromScene(u, 0.03).texture;
  const haupt = new T.SpotLight(0xffc08a, 3.0, 0, 0.3, 0.9);
  haupt.position.set(-3.2, 6.2, 6.6);
  haupt.target.position.set(0, 0.9, 1.0);
  haupt.castShadow = true;
  haupt.shadow.mapSize.set(1024, 1024);
  haupt.shadow.bias = -0.0012;
  haupt.shadow.camera.near = 3;
  haupt.shadow.camera.far = 16;
  const kante = new T.DirectionalLight(0x6f9aa6, 0.95);
  kante.position.set(2.5, 5, -5);
  const riss = new T.PointLight(0xff7a22, 2.4, 6, 1.5);
  riss.position.set(0, 0.35, 0.5);
  const vorn = new T.PointLight(0xff7a22, 1.5, 3.4, 1.5);
  vorn.position.set(0.25, 0.25, 2.9);
  s.add(haupt, haupt.target, kante, riss, vorn, new T.HemisphereLight(0x50646a, 0x1c0f06, 0.2));
  return [riss, vorn];
}

export async function baueHalle(leinwand, ids, fortschritt) {
  const gl = new T.WebGLRenderer({ canvas: leinwand, antialias: true });
  gl.outputEncoding = T.sRGBEncoding;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true;
  const s = new T.Scene();
  s.background = new T.Color(0x040607);
  s.fog = new T.Fog(0x05090a, 7.5, 14);
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 40);
  baueRaum(s);
  const bild = baueFenster(s),
    glut = baueRiss(s),
    lichter = baueLicht(s, gl);
  const figuren = [];
  for (const [n, id] of ids.entries()) {
    const m = verschmelze(baueKlasse(id));
    m.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = !o.material.transparent));
    m.userData.beweglich = [];
    m.traverse((o) => ['schwebt', 'kreist'].includes(o.name) && m.userData.beweglich.push(o));
    m.position.set(PLAETZE[n][0], 0, PLAETZE[n][1]);
    s.add(m);
    figuren.push(m);
    fortschritt(n + 1);
    await new Promise((r) => setTimeout(r));
  }
  const schatten = await Promise.all(
    ids.map((id) => new T.TextureLoader().loadAsync(schattenbild(id)).catch(() => null)),
  );
  let gewaehlt = 0,
    sicht = 0;

  const passeAn = () => {
    const { clientWidth: b, clientHeight: h } = leinwand.parentElement;
    if (!b || !h) return;
    gl.setPixelRatio(Math.min(window.devicePixelRatio, BILDHOEHE / h > 1 ? 1.25 : Math.max(0.8, BILDHOEHE / h)));
    gl.setSize(b, h, false);
    kamera.aspect = b / h;
    // Alle sechs müssen in die Breite passen, die gewählte Figur in die Höhe
    const abstand = 7.6,
      breit = 2 * Math.atan(2.62 / abstand / kamera.aspect),
      hoch = 2 * Math.atan(1.95 / abstand);
    kamera.fov = (Math.max(breit, hoch) * 180) / Math.PI;
    kamera.position.set(0, 1.75, abstand);
    kamera.lookAt(0, 1.42, 0);
    kamera.updateProjectionMatrix();
  };

  const zeichne = (t, sofort) => {
    figuren.forEach((m, n) => {
      const an = n === gewaehlt,
        [x, z] = an ? VORN : PLAETZE[n],
        k = sofort ? 1 : 0.13;
      m.position.x += (x - m.position.x) * k;
      m.position.z += (z - m.position.z) * k;
      const blick = an ? -0.12 : -Math.atan2(x, 4.5) * 0.9;
      m.rotation.y += (blick - m.rotation.y) * k;
      stelle(m, sofort ? 0 : t + n * 1.7);
      m.userData.beweglich.forEach((o) => (o.rotation.y = t * 0.35));
    });
    sicht = Math.min(1, sicht + (sofort ? 1 : 0.05));
    bild.material.opacity = bild.material.map ? sicht : 0;
    const f = sofort ? 1 : 0.9 + Math.sin(t * 2.1) * 0.07 + Math.sin(t * 5.3) * 0.04;
    lichter[0].intensity = 2.4 * f;
    lichter[1].intensity = 1.5 * f;
    glut.color.setRGB(0.75 * f, 0.2 * f, 0.02);
    gl.render(s, kamera);
  };

  const strahl = new T.Raycaster();
  return {
    zeichne,
    passeAn,
    waehle(n) {
      gewaehlt = n;
      sicht = 0;
      bild.material.map = schatten[n];
      bild.material.needsUpdate = true;
    },
    faerbe: (n, haut, tuch) => faerbeKlasse(figuren[n], haut, tuch),
    // Welche Figur liegt unter dem Finger? x und y von 0 bis 1, -1 für keine
    trifft(x, y) {
      strahl.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, kamera);
      const o = strahl.intersectObjects(figuren, true)[0]?.object;
      return figuren.findIndex((m) => {
        for (let p = o; p; p = p.parent) if (p === m) return true;
        return false;
      });
    },
  };
}
