import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4752
export const colliderDesc = boxCollider([0,2.0539588928222656,0], [4.124891757965088,2.836085796356201,6.828753471374512])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles6x12.glb'
export function createRoofRoundTiles6x12() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles6x12(), placements)
}
export { createRoofRoundTiles6x12 as create }
