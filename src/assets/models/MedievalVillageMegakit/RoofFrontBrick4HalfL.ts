import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 140
export const colliderDesc = boxCollider([-1.0756518691778183,1.4665572717785835,-0.09018659591674805], [1.2050550132989883,1.59835933893919,0.24477708339691162])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick4HalfL.glb'
export function createRoofFrontBrick4HalfL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick4HalfL(), placements)
}
export { createRoofFrontBrick4HalfL as create }
