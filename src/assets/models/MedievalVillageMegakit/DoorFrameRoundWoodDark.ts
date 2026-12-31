import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 320
export const colliderDesc = boxCollider([-7.748603820800781e-7,1.2731518745422363,0.029453784227371216], [0.7034921646118164,1.2816967964172363,0.26948198676109314])
export const url = '/assets/compiled/MedievalVillageMegakit/DoorFrameRoundWoodDark.glb'
export function createDoorFrameRoundWoodDark() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoorFrameRoundWoodDark(), placements)
}
export { createDoorFrameRoundWoodDark as create }
