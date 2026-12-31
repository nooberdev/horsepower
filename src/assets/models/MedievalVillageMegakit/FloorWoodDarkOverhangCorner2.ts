import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 26
export const colliderDesc = boxCollider([-0.5216761827468872,-1.885928213596344e-7,0.125], [0.4783238172531128,0.010000179056078196,0.875])
export const url = '/assets/compiled/MedievalVillageMegakit/FloorWoodDarkOverhangCorner2.glb'
export function createFloorWoodDarkOverhangCorner2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFloorWoodDarkOverhangCorner2(), placements)
}
export { createFloorWoodDarkOverhangCorner2 as create }
