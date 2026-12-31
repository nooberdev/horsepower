import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 36
export const colliderDesc = boxCollider([-5.960464477539063e-8,0.00199798122048378,-0.09823264554142952], [1.0000000596046448,0.11876252666115761,0.21580271050333977])
export const url = '/assets/compiled/MedievalVillageMegakit/WallBottomCover.glb'
export function createWallBottomCover() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallBottomCover(), placements)
}
export { createWallBottomCover as create }
