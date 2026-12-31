import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 16
export const colliderDesc = boxCollider([-0.5000000063549548,-8.89413058757782e-8,0.12177011370658875], [0.4999999936450452,0.010000079404562712,0.8782298862934113])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorWoodLightOverhangCorner.glb'
export function createFloorWoodLightOverhangCorner() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorWoodLightOverhangCorner(), placements)
}
export { createFloorWoodLightOverhangCorner as create }
