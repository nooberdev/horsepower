import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 15
export const colliderDesc = boxCollider([0.016034692525863647,0.14542966132285073,-0.021945104002952576], [0.4169813096523285,0.14438591356156394,0.3976067453622818])
export const url = '/assets/compiled/StylizedNatureMegakit/Petal5.glb'
export function createPetal5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPetal5(), placements)
}
export { createPetal5 as create }
