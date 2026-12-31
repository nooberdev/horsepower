import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1662
export const colliderDesc = boxCollider([0,0.3363440486136824,-2.9802322387695312e-8], [0.35172876715660095,0.34106786525808275,0.35172873735427856])
export const url = '/assets/compiled/UltimateRPG/Potion8Filled.glb'
export function createPotion8Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion8Filled(), placements)
}
export { createPotion8Filled as create }
