import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 74
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5613443851470947,-0.11079446226358414], [1.0000000596046448,1.5613443851470947,0.20324086397886276])
export const url = '/assets/compiled/MedievalVillageMegakit/WallUnevenBrickDoorFlat.glb'
export function createWallUnevenBrickDoorFlat() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallUnevenBrickDoorFlat(), placements)
}
export { createWallUnevenBrickDoorFlat as create }
