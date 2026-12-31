import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1928
export const colliderDesc = boxCollider([0,0.10590322688221931,0], [0.3569227159023285,0.12188861891627312,0.20708000659942627])
export const url = '/assets/compiled/FantasyPropsMegakit/FarmCrateEmpty.glb'
export function createFarmCrateEmpty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFarmCrateEmpty(), placements)
}
export { createFarmCrateEmpty as create }
