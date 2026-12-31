import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 36
export const colliderDesc = boxCollider([-8.642673492431641e-7,1.4999997995455914,1.4156103134155273e-7], [0.14522750675678253,1.4999999620358295,0.1655888631939888])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerExteriorWideWood.glb'
export function createCornerExteriorWideWood() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerExteriorWideWood(), placements)
}
export { createCornerExteriorWideWood as create }
