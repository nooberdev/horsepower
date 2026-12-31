import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 486
export const colliderDesc = boxCollider([-0.00536709651350975,0.07399441272718832,0], [0.10752705857157707,0.07269389956491068,0.027890579774975777])
export const url = '/assets/compiled/FantasyPropsMegakit/SmallBottles1.glb'
export function createSmallBottles1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSmallBottles1(), placements)
}
export { createSmallBottles1 as create }
