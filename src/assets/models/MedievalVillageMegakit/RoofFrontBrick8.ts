import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 364
export const colliderDesc = boxCollider([0.0006794929504394531,2.591131918132305,0.22958792746067047], [4.255397319793701,2.722934015095234,0.5645516365766525])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick8.glb'
export function createRoofFrontBrick8() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick8(), placements)
}
export { createRoofFrontBrick8 as create }
