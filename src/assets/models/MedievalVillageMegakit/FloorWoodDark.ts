import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 32
export const colliderDesc = boxCollider([0,-1.969747245311737e-7,0], [1,0.010000187437981367,1])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorWoodDark.glb'
export function createFloorWoodDark() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorWoodDark(), placements)
}
export { createFloorWoodDark as create }
