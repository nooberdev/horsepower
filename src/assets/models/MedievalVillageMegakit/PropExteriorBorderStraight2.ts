import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 16
export const colliderDesc = boxCollider([0,0.06700902292871902,0.3499999940395355], [1.0000001192092896,0.06700899591302445,0.3499999940395355])
export const url = '/assets/compiled/MedievalVillageMegakit/PropExteriorBorderStraight2.glb'
export function createPropExteriorBorderStraight2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropExteriorBorderStraight2(), placements)
}
export { createPropExteriorBorderStraight2 as create }
