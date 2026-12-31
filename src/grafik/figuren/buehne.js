// 3D-Bühne: Kamera und Licht, mit denen aus Modellen Bilder werden.
import { backe } from '../../kern/leinwand.js';

export const T = window.THREE;
export const SZ = 320;

const gl = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
gl.setSize(SZ, SZ);
gl.outputEncoding = T.sRGBEncoding;
const szene = new T.Scene();
const kamera = new T.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 50);
kamera.position.set(6, 0.9 + 6 * Math.SQRT2 * Math.tan(Math.PI / 6), 6);
kamera.lookAt(0, 0.9, 0);
szene.add(new T.HemisphereLight(0x8a8fa8, 0x1a0f08, 0.55));
const sonne = new T.DirectionalLight(0xffd2a0, 1.25);
sonne.position.set(-1, 4, 5);
const kante = new T.DirectionalLight(0x7a90d0, 1.0);
kante.position.set(4, 3, -5);
szene.add(sonne, kante);

export function fotografiere(modell) {
  szene.add(modell);
  gl.render(szene, kamera);
  szene.remove(modell);
  return backe(SZ, SZ, (g) => g.drawImage(gl.domElement, 0, 0), 1);
}
