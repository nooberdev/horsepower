import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 62
export const colliderDesc = boxCollider([0,0.39815594255924225,-0.03828728199005127], [1.000000238418579,0.6018439382314682,1.0389586687088013])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorStraight.glb'
export function createStairsExteriorStraight() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorStraight(), placements)
}
export { createStairsExteriorStraight as create }
