import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 84
export const colliderDesc = boxCollider([4.842877388000488e-8,-0.3057992458343506,0.3825631060324479], [0.09985001012682915,0.37146466970443726,0.3825631223000716])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofSupport2.glb'
export function createRoofSupport2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofSupport2(), placements)
}
export { createRoofSupport2 as create }
