import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 252
export const colliderDesc = boxCollider([0.016094326972961426,1.402450330555439,0.22958803176879883], [2.1999017000198364,1.5342523977160454,0.5645517110824585])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick4.glb'
export function createRoofFrontBrick4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick4(), placements)
}
export { createRoofFrontBrick4 as create }
