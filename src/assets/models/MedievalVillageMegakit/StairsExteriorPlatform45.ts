import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 55
export const colliderDesc = boxCollider([0.00033533573150634766,0.49999999999999983,0.0003356337547302246], [1.0003355741500854,0.5000000000000002,1.0003357529640198])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorPlatform45.glb'
export function createStairsExteriorPlatform45() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorPlatform45(), placements)
}
export { createStairsExteriorPlatform45 as create }
