import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 60
export const colliderDesc = boxCollider([-9.5367431640625e-7,-0.002667039632797241,0.29999847430735826], [2.743129253387451,0.1155950129032135,0.3272635219618678])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontSupports.glb'
export function createRoofFrontSupports() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontSupports(), placements)
}
export { createRoofFrontSupports as create }
