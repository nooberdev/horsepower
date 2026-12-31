import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 28
export const colliderDesc = boxCollider([8.940696716308594e-8,0.49999999999999983,-2.086162567138672e-7], [1.0000000298023224,0.5000000000000002,1.0000000298023224])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorSides45.glb'
export function createStairsExteriorSides45() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorSides45(), placements)
}
export { createStairsExteriorSides45 as create }
