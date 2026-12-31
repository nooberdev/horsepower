import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2344
export const colliderDesc = boxCollider([0,0.567270771600306,-0.08347238600254059], [0.47478288412094116,0.5737199625000358,0.4981233924627304])
export const url = '/assets/compiled/UltimateRPG/ChestIngots.glb'
export function createChestIngots() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChestIngots(), placements)
}
export { createChestIngots as create }
