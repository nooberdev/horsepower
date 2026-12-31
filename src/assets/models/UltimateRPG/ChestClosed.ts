import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1728
export const colliderDesc = boxCollider([0,0.4060071932617575,-4.470348358154297e-8], [0.47478288412094116,0.4092699659522623,0.41188521683216095])
export const url = '/assets/compiled/UltimateRPG/ChestClosed.glb'
export function createChestClosed() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChestClosed(), placements)
}
export { createChestClosed as create }
