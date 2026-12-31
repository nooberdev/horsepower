import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 186
export const colliderDesc = boxCollider([-1.6566850524395704,2.1260898038744926,-0.09018629789352417], [1.7071571964770555,2.2578919008374214,0.2447773814201355])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick6HalfL.glb'
export function createRoofFrontBrick6HalfL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick6HalfL(), placements)
}
export { createRoofFrontBrick6HalfL as create }
