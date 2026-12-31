import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 158
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5613443851470947,-0.11079446226358414], [1.0000000596046448,1.5613443851470947,0.20324086397886276])
export const url = '/assets/compiled/MedievalVillageMegakit/WallUnevenBrickWindowThinRound.glb'
export function createWallUnevenBrickWindowThinRound() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallUnevenBrickWindowThinRound(), placements)
}
export { createWallUnevenBrickWindowThinRound as create }
