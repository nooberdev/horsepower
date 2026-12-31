import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2148
export const colliderDesc = boxCollider([0,1.2550434302538633,-4.0978193283081055e-7], [0.7306193113327026,1.2724264431744814,0.21449003368616104])
export const url = '/assets/compiled/FantasyPropsMegakit/Bookcase2.glb'
export function createBookcase2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookcase2(), placements)
}
export { createBookcase2 as create }
