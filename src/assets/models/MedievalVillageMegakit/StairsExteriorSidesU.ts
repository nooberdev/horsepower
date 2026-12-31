import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 56
export const colliderDesc = boxCollider([0,0.49999999999999983,-8.940696716308594e-8], [1.0000001192092896,0.5000000000000002,0.9999999105930328])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorSidesU.glb'
export function createStairsExteriorSidesU() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorSidesU(), placements)
}
export { createStairsExteriorSidesU as create }
