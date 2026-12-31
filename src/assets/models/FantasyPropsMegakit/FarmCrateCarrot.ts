import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5262
export const colliderDesc = boxCollider([0,0.18967599421739578,-0.07641801238059998], [0.35689881443977356,0.20566143840551376,0.28349801898002625])
export const url = '/assets/compiled/FantasyPropsMegakit/FarmCrateCarrot.glb'
export function createFarmCrateCarrot() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFarmCrateCarrot(), placements)
}
export { createFarmCrateCarrot as create }
