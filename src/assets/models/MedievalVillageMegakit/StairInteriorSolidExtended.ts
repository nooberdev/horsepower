import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 376
export const colliderDesc = boxCollider([0,1.5048346361145377,-2.721311464905739], [0.8843992948532104,1.5229861894622445,3.0791512578725815])
export const url = '/assets/compiled/MedievalVillageMegakit/StairInteriorSolidExtended.glb'
export function createStairInteriorSolidExtended() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairInteriorSolidExtended(), placements)
}
export { createStairInteriorSolidExtended as create }
