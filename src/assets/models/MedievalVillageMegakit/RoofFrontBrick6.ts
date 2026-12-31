import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 328
export const colliderDesc = boxCollider([0.0006796121597290039,2.1260898038744926,0.2295883297920227], [3.347197651863098,2.2578919008374214,0.5645520091056824])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick6.glb'
export function createRoofFrontBrick6() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick6(), placements)
}
export { createRoofFrontBrick6 as create }
