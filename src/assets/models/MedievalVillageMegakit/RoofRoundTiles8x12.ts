import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 6356
export const colliderDesc = boxCollider([0,2.6107054948806763,-0.05103445053100586], [4.975997447967529,3.390661597251892,7.066093921661377])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles8x12.glb'
export function createRoofRoundTiles8x12() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles8x12(), placements)
}
export { createRoofRoundTiles8x12 as create }
