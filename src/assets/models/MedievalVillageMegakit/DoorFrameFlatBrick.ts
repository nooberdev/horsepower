import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1880
export const colliderDesc = boxCollider([-0.0009017586708068848,1.1861368489917368,-0.04797015339136124], [0.7873037457466125,1.1878293680492789,0.2471635863184929])
export const url = '/assets/compiled/MedievalVillageMegakit/DoorFrameFlatBrick.glb'
export function createDoorFrameFlatBrick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoorFrameFlatBrick(), placements)
}
export { createDoorFrameFlatBrick as create }
