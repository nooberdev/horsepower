import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2520
export const colliderDesc = boxCollider([0,1.6010748744010925,0.00010585784912109375], [2.756538152694702,2.11679345369339,3.786140203475952])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles4x6.glb'
export function createRoofRoundTiles4x6() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles4x6(), placements)
}
export { createRoofRoundTiles4x6 as create }
