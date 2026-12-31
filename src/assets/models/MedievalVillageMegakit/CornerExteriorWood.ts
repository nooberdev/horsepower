import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 12
export const colliderDesc = boxCollider([-1.1920928955078125e-7,1.499999805527068,1.1175870895385742e-8], [0.10508721321821213,1.4999999560543529,0.11982006207108498])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerExteriorWood.glb'
export function createCornerExteriorWood() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerExteriorWood(), placements)
}
export { createCornerExteriorWood as create }
