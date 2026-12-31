import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1584
export const colliderDesc = boxCollider([0,0.6074763387441635,-7.450580596923828e-8], [0.43838363885879517,0.6110112816095352,0.43838362395763397])
export const url = '/assets/compiled/UltimateRPG/Potion2Empty.glb'
export function createPotion2Empty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion2Empty(), placements)
}
export { createPotion2Empty as create }
