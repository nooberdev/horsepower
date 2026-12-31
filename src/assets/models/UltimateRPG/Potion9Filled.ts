import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1678
export const colliderDesc = boxCollider([0,0.6475320755271241,-8.940696716308594e-8], [0.6286142468452454,0.6453969777794555,0.628614217042923])
export const url = '/assets/compiled/UltimateRPG/Potion9Filled.glb'
export function createPotion9Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion9Filled(), placements)
}
export { createPotion9Filled as create }
