import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3116
export const colliderDesc = boxCollider([0,1.5988642573356628,0.012616395950317383], [2.756538152694702,2.11458283662796,4.841369867324829])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles4x8.glb'
export function createRoofRoundTiles4x8() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles4x8(), placements)
}
export { createRoofRoundTiles4x8 as create }
