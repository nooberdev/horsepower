import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1662
export const colliderDesc = boxCollider([0,0.7483825238887221,-2.9802322387695312e-8], [0.35172876715660095,0.7551184145268053,0.35172873735427856])
export const url = '/assets/compiled/UltimateRPG/Potion7Filled.glb'
export function createPotion7Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion7Filled(), placements)
}
export { createPotion7Filled as create }
