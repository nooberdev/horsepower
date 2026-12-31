import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1892
export const colliderDesc = boxCollider([0.6080136299133301,0,-2.8312206268310547e-7], [1.0311448574066162,3.1765544414520264,0.13043907284736633])
export const url = '/assets/compiled/MedievalWeapons/AxeDouble.glb'
export function createAxeDouble() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createAxeDouble(), placements)
}
export { createAxeDouble as create }
