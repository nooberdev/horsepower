import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 16
export const colliderDesc = boxCollider([0,-1.969747245311737e-7,-0.4999999999999985], [1,0.010000187437981367,0.5000000000000016])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorWoodDarkHalf3.glb'
export function createFloorWoodDarkHalf3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorWoodDarkHalf3(), placements)
}
export { createFloorWoodDarkHalf3 as create }
