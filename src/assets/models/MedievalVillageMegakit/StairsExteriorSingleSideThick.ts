import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 12
export const colliderDesc = boxCollider([-2.384185791015625e-7,0.5,0], [0.20000004768371582,0.5,1])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorSingleSideThick.glb'
export function createStairsExteriorSingleSideThick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorSingleSideThick(), placements)
}
export { createStairsExteriorSingleSideThick as create }
