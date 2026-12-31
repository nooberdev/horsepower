import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4480
export const colliderDesc = boxCollider([0,2.6107054948806763,0.07772397994995117], [4.975997447967529,3.390661597251892,5.929722309112549])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles8x10.glb'
export function createRoofRoundTiles8x10() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles8x10(), placements)
}
export { createRoofRoundTiles8x10 as create }
