import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 146
export const colliderDesc = boxCollider([1.0787623971700668,1.4665572717785835,-0.09018659591674805], [1.2081655412912369,1.59835933893919,0.24477708339691162])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick4HalfR.glb'
export function createRoofFrontBrick4HalfR() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick4HalfR(), placements)
}
export { createRoofFrontBrick4HalfR as create }
