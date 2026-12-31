import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 32
export const colliderDesc = boxCollider([0.5,-3.4458935260772705e-8,0], [0.5,0.010000024922192097,1])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorWoodDarkHalf2.glb'
export function createFloorWoodDarkHalf2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorWoodDarkHalf2(), placements)
}
export { createFloorWoodDarkHalf2 as create }
