import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 776
export const colliderDesc = boxCollider([-0.0038678795099258423,0.10493983328342438,0], [0.40642575919628143,0.5988107174634933,0.06782905012369156])
export const url = '/assets/compiled/FantasyPropsMegakit/PickaxeBronze.glb'
export function createPickaxeBronze() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPickaxeBronze(), placements)
}
export { createPickaxeBronze as create }
