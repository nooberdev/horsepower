import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 68
export const colliderDesc = boxCollider([0,0.49999999999999983,0.000335693359375], [1.0000001192092896,0.5000000000000002,1.000335693359375])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorPlatformU.glb'
export function createStairsExteriorPlatformU() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorPlatformU(), placements)
}
export { createStairsExteriorPlatformU as create }
