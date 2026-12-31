import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 196
export const colliderDesc = boxCollider([0,1.4999999403953552,0.03202282637357712], [1,1.5000000596046448,0.0320228636264801])
export const url = '/assets/compiled/MedievalVillageMegakit/WallArch.glb'
export function createWallArch() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallArch(), placements)
}
export { createWallArch as create }
