import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 72
export const colliderDesc = boxCollider([-0.0008889436721801758,1.5613443851470947,-0.1107943058013916], [1.0008889436721802,1.5613443851470947,0.2032410204410553])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterStraightR.glb'
export function createWallPlasterStraightR() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterStraightR(), placements)
}
export { createWallPlasterStraightR as create }
