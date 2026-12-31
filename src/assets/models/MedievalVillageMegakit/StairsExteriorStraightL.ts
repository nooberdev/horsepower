import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 56
export const colliderDesc = boxCollider([0,0.39815594255924225,-0.03828728199005127], [1.000000238418579,0.6018439382314682,1.0389586687088013])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorStraightL.glb'
export function createStairsExteriorStraightL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorStraightL(), placements)
}
export { createStairsExteriorStraightL as create }
