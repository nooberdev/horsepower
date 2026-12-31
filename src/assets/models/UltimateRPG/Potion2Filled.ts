import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1822
export const colliderDesc = boxCollider([0,0.6122514754533768,-7.450580596923828e-8], [0.43838363885879517,0.6110113114118576,0.43838362395763397])
export const url = '/assets/compiled/UltimateRPG/Potion2Filled.glb'
export function createPotion2Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion2Filled(), placements)
}
export { createPotion2Filled as create }
