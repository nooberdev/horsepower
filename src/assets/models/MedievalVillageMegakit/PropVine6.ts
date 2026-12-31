import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 114
export const colliderDesc = boxCollider([0.03341352939605713,0.1621546745300293,-0.633556142449379], [2.0684903860092163,1.2341502904891968,0.7352305501699448])
export const url = '/assets/compiled/MedievalVillageMegakit/PropVine6.glb'
export function createPropVine6() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropVine6(), placements)
}
export { createPropVine6 as create }
