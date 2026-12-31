import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 16
export const colliderDesc = boxCollider([-0.0459542476455681,1.883170485496521,0.04595453443471342], [0.046491960354615,1.2335923910140991,0.04649218020495027])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerExteriorTopDown.glb'
export function createCornerExteriorTopDown() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerExteriorTopDown(), placements)
}
export { createCornerExteriorTopDown as create }
