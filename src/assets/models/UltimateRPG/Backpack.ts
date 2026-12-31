import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3960
export const colliderDesc = boxCollider([0,0,1.4901161193847656e-8], [0.5336074829101562,0.4752945899963379,0.4018657058477402])
export const url = '/assets/compiled/UltimateRPG/Backpack.glb'
export function createBackpack() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBackpack(), placements)
}
export { createBackpack as create }
