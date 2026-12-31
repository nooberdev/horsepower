import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3244
export const colliderDesc = boxCollider([0,2.0539588928222656,0.07789182662963867], [4.124891757965088,2.836085796356201,4.01609468460083])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles6x6.glb'
export function createRoofRoundTiles6x6() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles6x6(), placements)
}
export { createRoofRoundTiles6x6 as create }
