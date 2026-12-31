import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 204
export const colliderDesc = boxCollider([2.1241667848080397,2.591131918132305,-0.0901867002248764], [2.174638928845525,2.722934015095234,0.24477700889110565])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick8HalfR.glb'
export function createRoofFrontBrick8HalfR() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick8HalfR(), placements)
}
export { createRoofFrontBrick8HalfR as create }
