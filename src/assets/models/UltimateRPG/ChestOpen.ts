import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1696
export const colliderDesc = boxCollider([-0.0006084591150283813,0.5724863052600995,-0.06480193138122559], [0.47478286921977997,0.5737199544673786,0.4981231689453125])
export const url = '/assets/compiled/UltimateRPG/ChestOpen.glb'
export function createChestOpen() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChestOpen(), placements)
}
export { createChestOpen as create }
