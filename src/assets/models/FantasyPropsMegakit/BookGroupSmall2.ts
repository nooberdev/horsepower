import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 104
export const colliderDesc = boxCollider([0.0098680779337883,0.14042372594121844,-0.013891518115997314], [0.11377640813589096,0.14155878534074873,0.11862218379974365])
export const url = '/assets/compiled/FantasyPropsMegakit/BookGroupSmall2.glb'
export function createBookGroupSmall2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookGroupSmall2(), placements)
}
export { createBookGroupSmall2 as create }
