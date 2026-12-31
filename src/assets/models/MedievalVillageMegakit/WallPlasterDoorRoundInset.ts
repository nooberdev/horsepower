import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 180
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5613443851470947,-0.4537767991423607], [1.0000000596046448,1.5613443851470947,0.5462232008576393])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterDoorRoundInset.glb'
export function createWallPlasterDoorRoundInset() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterDoorRoundInset(), placements)
}
export { createWallPlasterDoorRoundInset as create }
