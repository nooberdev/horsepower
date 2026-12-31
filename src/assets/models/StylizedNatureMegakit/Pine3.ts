import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4964
export const colliderDesc = boxCollider([-0.3080395460128784,3.461010806262493,-0.29443681240081787], [1.8056973218917847,3.6960994079709053,1.9979017972946167])
export const url = '/assets/compiled/StylizedNatureMegakit/Pine3.glb'
export function createPine3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPine3(), placements)
}
export { createPine3 as create }
