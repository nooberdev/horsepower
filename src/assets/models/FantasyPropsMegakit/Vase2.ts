import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 598
export const colliderDesc = boxCollider([1.4901161193847656e-8,0.2572623085579835,0], [0.3473413437604904,0.25815675739431754,0.3473413288593292])
export const url = '/assets/compiled/FantasyPropsMegakit/Vase2.glb'
export function createVase2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createVase2(), placements)
}
export { createVase2 as create }
