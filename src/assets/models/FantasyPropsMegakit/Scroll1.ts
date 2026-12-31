import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 512
export const colliderDesc = boxCollider([0.0012515708804130554,0.03038912918418646,0.0061180125921964645], [0.1219460666179657,0.029393688775599003,0.03155822493135929])
export const url = '/assets/compiled/FantasyPropsMegakit/Scroll1.glb'
export function createScroll1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createScroll1(), placements)
}
export { createScroll1 as create }
