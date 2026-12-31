import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 124
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5613443851470947,-0.1107943058013916], [1.0000000596046448,1.5613443851470947,0.2032410204410553])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterWindowWideRound.glb'
export function createWallPlasterWindowWideRound() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterWindowWideRound(), placements)
}
export { createWallPlasterWindowWideRound as create }
