import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 142
export const colliderDesc = boxCollider([-0.4412153363227844,1.5468593835830688,0.4412155747413635], [1.5587846636772156,1.569905161857605,1.558785617351532])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangPlasterCornerFront.glb'
export function createOverhangPlasterCornerFront() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangPlasterCornerFront(), placements)
}
export { createOverhangPlasterCornerFront as create }
