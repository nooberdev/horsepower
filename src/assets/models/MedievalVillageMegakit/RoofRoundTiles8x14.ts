import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5484
export const colliderDesc = boxCollider([0,2.6107054948806763,-0.024187564849853516], [4.975997447967529,3.390661597251892,7.852941513061523])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles8x14.glb'
export function createRoofRoundTiles8x14() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles8x14(), placements)
}
export { createRoofRoundTiles8x14 as create }
