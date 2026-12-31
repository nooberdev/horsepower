import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1100
export const colliderDesc = boxCollider([0.007694989442825317,0.5878525925800204,0.07603833079338074], [0.5704441368579865,0.5849416302517056,0.4508773386478424])
export const url = '/assets/compiled/FantasyPropsMegakit/Whetstone.glb'
export function createWhetstone() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWhetstone(), placements)
}
export { createWhetstone as create }
