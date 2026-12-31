// 3D-Bühne: Kamera und Licht, mit denen aus Modellen Bilder werden.
import * as T from 'three';
import { backe } from '../leinwand';

export const SZ = 256;

const gl = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
gl.setSize(SZ, SZ);
gl.outputEncoding = T.sRGBEncoding;
const szene = new T.Scene();
const kamera = new T.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 50);
kamera.position.set(6, 0.9 + 6 * Math.SQRT2 * Math.tan(Math.PI / 6), 6);
kamera.lookAt(0, 0.9, 0);
// Hauptlicht von links oben, kühle Kante von hinten
szene.add(new T.HemisphereLight(0xb4ccc8, 0x2a1e14, 1.15));
const sonne = new T.DirectionalLight(0xffe0b8, 2.3);
sonne.position.set(-1, 4, 5);
const kante = new T.DirectionalLight(0x8ab4c0, 1.7);
kante.position.set(4, 3, -5);
szene.add(sonne, kante);

export function fotografiere(modell: T.Object3D): HTMLCanvasElement {
  szene.add(modell);
  gl.render(szene, kamera);
  szene.remove(modell);
  return backe(SZ, SZ, (g) => g.drawImage(gl.domElement, 0, 0), 1);
}
