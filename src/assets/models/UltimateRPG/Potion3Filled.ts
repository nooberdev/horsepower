import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1982
export const colliderDesc = boxCollider([0,0.6183707860764116,-7.450580596923828e-8], [0.359329491853714,0.6121437402907759,0.3593294769525528])
export const url = '/assets/compiled/UltimateRPG/Potion3Filled.glb'
export function createPotion3Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion3Filled(), placements)
}
export { createPotion3Filled as create }
