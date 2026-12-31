import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 12
export const colliderDesc = boxCollider([-0.9000002145767212,0.5,0], [0.10000002384185791,0.5,1])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorSingleSide.glb'
export function createStairsExteriorSingleSide() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorSingleSide(), placements)
}
export { createStairsExteriorSingleSide as create }
