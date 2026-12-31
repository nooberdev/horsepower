import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3648
export const colliderDesc = boxCollider([-0.0279158353805542,3.4530304595828056,-0.08309543132781982], [2.8640424013137817,3.688119061291218,2.610603451728821])
export const url = '/assets/compiled/StylizedNatureMegakit/Pine2.glb'
export function createPine2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPine2(), placements)
}
export { createPine2 as create }
