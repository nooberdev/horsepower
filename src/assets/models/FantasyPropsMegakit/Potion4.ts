import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 536
export const colliderDesc = boxCollider([0,0.10010333197715227,0], [0.07385926693677902,0.10027925831673201,0.07385926693677902])
export const url = '/assets/compiled/FantasyPropsMegakit/Potion4.glb'
export function createPotion4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion4(), placements)
}
export { createPotion4 as create }
