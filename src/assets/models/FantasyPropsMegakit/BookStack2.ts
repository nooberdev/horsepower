import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 446
export const colliderDesc = boxCollider([-0.002957575023174286,0.09777494857553393,0.012406762689352036], [0.13724162429571152,0.0991999547695741,0.11363526061177254])
export const url = '/assets/compiled/FantasyPropsMegakit/BookStack2.glb'
export function createBookStack2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookStack2(), placements)
}
export { createBookStack2 as create }
