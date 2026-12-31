import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2352
export const colliderDesc = boxCollider([0,0.7426683162339032,-8.940696716308594e-8], [0.3540586233139038,0.7525116945616901,0.3540586233139038])
export const url = '/assets/compiled/UltimateRPG/Potion6Empty.glb'
export function createPotion6Empty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion6Empty(), placements)
}
export { createPotion6Empty as create }
