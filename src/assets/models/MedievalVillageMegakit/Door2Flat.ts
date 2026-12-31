import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 6032
export const colliderDesc = boxCollider([0.5142451487481594,1.0898430943489075,-0.0032317042350769043], [0.5569095648825169,1.05021733045578,0.13045018911361694])
export const url = '/assets/compiled/MedievalVillageMegakit/Door2Flat.glb'
export function createDoor2Flat() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor2Flat(), placements)
}
export { createDoor2Flat as create }
