import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 204
export const colliderDesc = boxCollider([-2.1127899270504713,2.591131918132305,-0.0901867002248764], [2.1632620710879564,2.722934015095234,0.24477700889110565])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick8HalfL.glb'
export function createRoofFrontBrick8HalfL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick8HalfL(), placements)
}
export { createRoofFrontBrick8HalfL as create }
