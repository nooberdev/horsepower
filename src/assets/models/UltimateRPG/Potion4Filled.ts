import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1854
export const colliderDesc = boxCollider([0,0.6121549161616713,-7.450580596923828e-8], [0.359329491853714,0.6183596102055162,0.3593294769525528])
export const url = '/assets/compiled/UltimateRPG/Potion4Filled.glb'
export function createPotion4Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion4Filled(), placements)
}
export { createPotion4Filled as create }
