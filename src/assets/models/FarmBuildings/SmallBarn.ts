import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2176
export const colliderDesc = boxCollider([-0.051630496978759766,2.480717596678005,0.024880051612854004], [3.0393595695495605,2.48055559668137,3.136942982673645])
export const url = '/assets/compiled/FarmBuildings/SmallBarn.glb'
export function createSmallBarn() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSmallBarn(), placements)
}
export { createSmallBarn as create }
