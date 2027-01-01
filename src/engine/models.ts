/* Ready-made 3D models (Poly Haven and KayKit, public domain). Each one is centred and stood on its own base,
   so placing it at a height always rests it there. To add one: drop a .glb in models/ and add a line. */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { asset } from '../dom';
import { patch } from './materials';
/* name: [file, scale, hang from the top instead of standing] */
const LIST: Record<string, [file: string, scale: number, hang?: boolean]> = {
  stool: ['stool', 0.92],
  chair: ['chair', 1],
  chairWood: ['chair_wood', 1],
  table: ['table', 1],
  armchair: ['armchair', 0.95],
  coffeeTable: ['coffee_table', 1],
  plant: ['plant', 1],
  lamp: ['lamp', 1, true],
  streetLamp: ['street_lamp', 1.12],
  bench: ['bench', 1],
  pan: ['k_pan_a', 0.34],
  pot: ['k_pot_a', 0.3],
  bowl: ['k_bowl', 0.26],
  plate: ['k_plate', 0.24],
  jarA: ['k_jar_a_medium', 0.3],
  jarB: ['k_jar_b_medium', 0.3],
  jarC: ['k_jar_c_small', 0.3],
  board: ['k_cuttingboard', 0.34],
  rack: ['k_dishrack_plates', 0.36],
};
const TINT: Record<string, string> = { pan: '#4c4f52', pot: '#c4573f', chairWood: '#b08a62' };
export interface Model {
  parts: [T.BufferGeometry, T.Material][];
  size: T.Vector3;
}
export const models: Record<string, Model | undefined> = {};
export const loadModels = async () => {
  const L = new GLTFLoader();
  await Promise.all(
    Object.entries(LIST).map(async ([name, [file, k, hang]]) => {
      if (models[name]) {
        return;
      }
      try {
        const { scene } = await L.loadAsync(asset(`models/${file}.glb`));
        scene.updateMatrixWorld(true);
        const box = new T.Box3().setFromObject(scene);
        const c = box.getCenter(new T.Vector3());
        const parts: Model['parts'] = [];
        scene.traverse((o) => {
          if (!(o instanceof T.Mesh)) {
            return;
          }
          const g = (o.geometry as T.BufferGeometry)
            .clone()
            .applyMatrix4(o.matrixWorld)
            .translate(-c.x, hang ? -box.max.y : -box.min.y, -c.z)
            .scale(k, k, k);
          for (const a of Object.keys(g.attributes)) {
            if (!['position', 'normal', 'uv'].includes(a)) {
              g.deleteAttribute(a);
            }
          }
          const s = o.material as T.MeshStandardMaterial;
          const m = patch(
            new T.MeshStandardMaterial({
              map: s.map,
              normalMap: s.normalMap,
              roughnessMap: s.roughnessMap,
              metalnessMap: s.metalnessMap,
              color: s.color,
              roughness: s.roughness,
              metalness: s.metalness,
              side: name === 'plant' ? T.DoubleSide : s.side,
              alphaTest: name === 'plant' ? 0.4 : 0,
            }),
          );
          if (TINT[name]) {
            m.color.set(TINT[name]);
          }
          if (s.normalMap) {
            m.normalScale.copy(s.normalScale);
          }
          parts.push([g, m]);
        });
        const z = box.getSize(new T.Vector3()).multiplyScalar(k);
        models[name] = { parts, size: z };
      } catch (e) {
        console.warn('model', name, e);
      }
    }),
  );
};
