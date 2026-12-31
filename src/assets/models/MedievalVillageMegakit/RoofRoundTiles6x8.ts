import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3796
export const colliderDesc = boxCollider([0,2.0539588928222656,0.012616395950317383], [4.124891757965088,2.836085796356201,4.841369867324829])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles6x8.glb'
export function createRoofRoundTiles6x8() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles6x8(), placements)
}
export { createRoofRoundTiles6x8 as create }
