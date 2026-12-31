import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4066
export const colliderDesc = boxCollider([0.11566758155822754,4.476418539881706,-0.20192360877990723], [1.9127628803253174,4.719190552830696,1.8776867389678955])
export const url = '/assets/compiled/StylizedNatureMegakit/CommonTree4.glb'
export function createCommonTree4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCommonTree4(), placements)
}
export { createCommonTree4 as create }
