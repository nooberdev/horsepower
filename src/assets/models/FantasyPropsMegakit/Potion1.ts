import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 440
export const colliderDesc = boxCollider([0,0.06979552870325278,0], [0.05693448707461357,0.07019109065004159,0.05693448707461357])
export const url = '/assets/compiled/FantasyPropsMegakit/Potion1.glb'
export function createPotion1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion1(), placements)
}
export { createPotion1 as create }
