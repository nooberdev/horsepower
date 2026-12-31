import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 32
export const colliderDesc = boxCollider([0,0.49999999999999983,0], [1.000000238418579,0.5000000000000002,1.00067138671875])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorPlatform.glb'
export function createStairsExteriorPlatform() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorPlatform(), placements)
}
export { createStairsExteriorPlatform as create }
