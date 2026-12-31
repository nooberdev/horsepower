import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 13
export const colliderDesc = boxCollider([-0.02679681032896042,0.12183781354514167,-0.0015149712562561035], [0.23011953383684158,0.1218366286269088,0.22748082876205444])
export const url = '/assets/compiled/StylizedNatureMegakit/Petal1.glb'
export function createPetal1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPetal1(), placements)
}
export { createPetal1 as create }
