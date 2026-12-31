import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2192
export const colliderDesc = boxCollider([0,2.053958922624588,2.3578916788101196], [4.124891757965088,2.836085766553879,2.4960941076278687])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles6x4.glb'
export function createRoofRoundTiles6x4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles6x4(), placements)
}
export { createRoofRoundTiles6x4 as create }
