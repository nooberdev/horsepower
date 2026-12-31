import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 472
export const colliderDesc = boxCollider([0,0.13058268862369005,0], [0.06371816992759705,0.1307586149632698,0.06371816992759705])
export const url = '/assets/compiled/FantasyPropsMegakit/Potion2.glb'
export function createPotion2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion2(), placements)
}
export { createPotion2 as create }
