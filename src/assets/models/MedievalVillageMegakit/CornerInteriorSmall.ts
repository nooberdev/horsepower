import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 12
export const colliderDesc = boxCollider([0.2999998927116394,1.499999805527068,-0.30000000447034836], [0.10508722066879272,1.4999999560543529,0.11982006579637527])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerInteriorSmall.glb'
export function createCornerInteriorSmall() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerInteriorSmall(), placements)
}
export { createCornerInteriorSmall as create }
