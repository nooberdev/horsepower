import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3144
export const colliderDesc = boxCollider([0,1.9877921044826508,-2.0372965410351753], [0.8583554625511169,1.965283066034317,2.2816121503710747])
export const url = '/assets/compiled/MedievalVillageMegakit/StairInteriorRails.glb'
export function createStairInteriorRails() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairInteriorRails(), placements)
}
export { createStairInteriorRails as create }
