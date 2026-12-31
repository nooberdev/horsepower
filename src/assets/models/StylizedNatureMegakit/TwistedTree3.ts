import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 10089
export const colliderDesc = boxCollider([1.1887285709381104,7.834795705974102,-0.7672805786132812], [5.678747892379761,8.036270387470722,5.752809524536133])
export const url = '/assets/compiled/StylizedNatureMegakit/TwistedTree3.glb'
export function createTwistedTree3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTwistedTree3(), placements)
}
export { createTwistedTree3 as create }
