import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 72
export const colliderDesc = boxCollider([0.0008888840675354004,1.5613443851470947,-0.1107943058013916], [1.000889003276825,1.5613443851470947,0.2032410204410553])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterStraightL.glb'
export function createWallPlasterStraightL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterStraightL(), placements)
}
export { createWallPlasterStraightL as create }
