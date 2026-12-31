import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4224
export const colliderDesc = boxCollider([0.0000020265579223632812,3.9393820769619197,0.04866957664489746], [3.863447070121765,3.9433860771823674,4.111223459243774])
export const url = '/assets/compiled/FarmBuildings/BigBarn.glb'
export function createBigBarn() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBigBarn(), placements)
}
export { createBigBarn as create }
