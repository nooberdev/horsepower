import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 56
export const colliderDesc = boxCollider([0.000786513090133667,1.147584842517972,-0.04906373471021652], [0.7869960367679596,1.1561296712607145,0.19422607868909836])
export const url = '/assets/compiled/MedievalVillageMegakit/DoorFrameFlatWoodDark.glb'
export function createDoorFrameFlatWoodDark() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoorFrameFlatWoodDark(), placements)
}
export { createDoorFrameFlatWoodDark as create }
