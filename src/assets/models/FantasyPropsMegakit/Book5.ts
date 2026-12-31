import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 96
export const colliderDesc = boxCollider([-0.014097224920988083,0,0], [0.10646254941821098,0.031820107251405716,0.14356225728988647])
export const url = '/assets/compiled/FantasyPropsMegakit/Book5.glb'
export function createBook5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBook5(), placements)
}
export { createBook5 as create }
