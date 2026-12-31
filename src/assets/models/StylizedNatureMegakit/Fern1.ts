import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 288
export const colliderDesc = boxCollider([0.03222465515136719,0.3427871912717819,0.04762387275695801], [1.4134669303894043,0.42012162506580353,1.326159954071045])
export const url = '/assets/compiled/StylizedNatureMegakit/Fern1.glb'
export function createFern1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFern1(), placements)
}
export { createFern1 as create }
