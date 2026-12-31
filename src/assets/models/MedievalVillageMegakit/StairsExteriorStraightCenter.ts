import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 50
export const colliderDesc = boxCollider([-1.1920928955078125e-7,0.30736391246318817,-0.03828728199005127], [1.0000001192092896,0.5110519081354141,1.0389586687088013])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorStraightCenter.glb'
export function createStairsExteriorStraightCenter() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorStraightCenter(), placements)
}
export { createStairsExteriorStraightCenter as create }
