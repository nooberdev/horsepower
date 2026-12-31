import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2744
export const colliderDesc = boxCollider([0.004446297883987427,1.4341750741004944,7.450580596923828e-9], [0.9745519459247589,1.434175193309784,0.07802899181842804])
export const url = '/assets/compiled/MedievalVillageMegakit/PropMetalFenceSimple.glb'
export function createPropMetalFenceSimple() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropMetalFenceSimple(), placements)
}
export { createPropMetalFenceSimple as create }
