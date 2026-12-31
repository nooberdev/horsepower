import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4
export const colliderDesc = boxCollider([0,-1.969747245311737e-7,0], [1,0.010000187437981367,1])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorRedBrick.glb'
export function createFloorRedBrick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorRedBrick(), placements)
}
export { createFloorRedBrick as create }
