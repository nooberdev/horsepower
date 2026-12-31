import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1068
export const colliderDesc = boxCollider([0,0.08929987996816635,0], [0.2696574032306671,0.11190810054540634,0.24300943315029144])
export const url = '/assets/compiled/FantasyPropsMegakit/Pot1.glb'
export function createPot1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPot1(), placements)
}
export { createPot1 as create }
