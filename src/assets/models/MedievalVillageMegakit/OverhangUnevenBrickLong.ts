import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 196
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.514005184173584,0.8999999538064003], [1.0000000596046448,1.514005184173584,1.1000000461935997])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangUnevenBrickLong.glb'
export function createOverhangUnevenBrickLong() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangUnevenBrickLong(), placements)
}
export { createOverhangUnevenBrickLong as create }
