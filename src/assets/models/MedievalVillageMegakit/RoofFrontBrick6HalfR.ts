import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 186
export const colliderDesc = boxCollider([1.6496248822659254,2.1260898038744926,-0.09018629789352417], [1.7000970263034105,2.2578919008374214,0.2447773814201355])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick6HalfR.glb'
export function createRoofFrontBrick6HalfR() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick6HalfR(), placements)
}
export { createRoofFrontBrick6HalfR as create }
