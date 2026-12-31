import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4300
export const colliderDesc = boxCollider([0,2.0539588928222656,0.028512239456176758], [4.124891757965088,2.836085796356201,5.926093339920044])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles6x10.glb'
export function createRoofRoundTiles6x10() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles6x10(), placements)
}
export { createRoofRoundTiles6x10 as create }
