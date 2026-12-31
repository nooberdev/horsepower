import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4
export const colliderDesc = boxCollider([0,-1.969747245311737e-7,0], [1,0.010000187437981367,1])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorBrick.glb'
export function createFloorBrick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorBrick(), placements)
}
export { createFloorBrick as create }
