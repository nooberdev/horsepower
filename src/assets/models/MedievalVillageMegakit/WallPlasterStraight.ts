import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 86
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5602964460849762,-0.1107943058013916], [1.0000000596046448,1.5623923242092133,0.2032410204410553])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterStraight.glb'
export function createWallPlasterStraight() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterStraight(), placements)
}
export { createWallPlasterStraight as create }
