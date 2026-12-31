import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 26
export const colliderDesc = boxCollider([-0.5216761827468872,-1.885928213596344e-7,0.125], [0.4783238172531128,0.010000179056078196,0.875])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorWoodLightOverhangCorner2.glb'
export function createFloorWoodLightOverhangCorner2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorWoodLightOverhangCorner2(), placements)
}
export { createFloorWoodLightOverhangCorner2 as create }
