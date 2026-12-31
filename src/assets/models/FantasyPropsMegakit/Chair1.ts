import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 496
export const colliderDesc = boxCollider([0,0.5589361190795898,-0.01707783341407776], [0.29025912284851074,0.5616421699523926,0.2744690477848053])
export const url = '/assets/compiled/FantasyPropsMegakit/Chair1.glb'
export function createChair1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChair1(), placements)
}
export { createChair1 as create }
