import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3370
export const colliderDesc = boxCollider([0.0291750431060791,4.883127078413963,-0.26048457622528076], [2.9010121822357178,5.118215695023537,2.6854227781295776])
export const url = '/assets/compiled/StylizedNatureMegakit/Pine4.glb'
export function createPine4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPine4(), placements)
}
export { createPine4 as create }
