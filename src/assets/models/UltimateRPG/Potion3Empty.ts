import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1584
export const colliderDesc = boxCollider([0,0.600418493617326,-7.450580596923828e-8], [0.359329491853714,0.6121438289992511,0.3593294769525528])
export const url = '/assets/compiled/UltimateRPG/Potion3Empty.glb'
export function createPotion3Empty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion3Empty(), placements)
}
export { createPotion3Empty as create }
