import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 30
export const colliderDesc = boxCollider([-1.7881393432617188e-7,0.49999999999999983,0], [1.0000000596046448,0.5000000000000002,1.00067138671875])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorSidePlatform.glb'
export function createStairsExteriorSidePlatform() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorSidePlatform(), placements)
}
export { createStairsExteriorSidePlatform as create }
