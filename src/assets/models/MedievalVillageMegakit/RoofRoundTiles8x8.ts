import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3888
export const colliderDesc = boxCollider([0,2.6107054948806763,0.08135294914245605], [4.975997447967529,3.390661597251892,5.166093587875366])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles8x8.glb'
export function createRoofRoundTiles8x8() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles8x8(), placements)
}
export { createRoofRoundTiles8x8 as create }
