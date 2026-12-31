import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5234
export const colliderDesc = boxCollider([-0.00008276104927062988,0.3045744448900223,0.15238668769598007], [0.5685671269893646,0.323689803481102,0.14228937774896622])
export const url = '/assets/compiled/FantasyPropsMegakit/ShelfSmallBottles.glb'
export function createShelfSmallBottles() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createShelfSmallBottles(), placements)
}
export { createShelfSmallBottles as create }
