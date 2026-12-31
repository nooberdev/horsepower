import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 858
export const colliderDesc = boxCollider([-0.0021847188472747803,0.40199324185959995,0.0282936692237854], [0.3275883197784424,0.3995762795675546,0.2721967101097107])
export const url = '/assets/compiled/FantasyPropsMegakit/Bag.glb'
export function createBag() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBag(), placements)
}
export { createBag as create }
