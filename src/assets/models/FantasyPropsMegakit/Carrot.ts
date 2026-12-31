import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 634
export const colliderDesc = boxCollider([-0.024570830166339874,0.04512566328048706,0.0040275417268276215], [0.08992655575275421,0.2829015552997589,0.11102287098765373])
export const url = '/assets/compiled/FantasyPropsMegakit/Carrot.glb'
export function createCarrot() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCarrot(), placements)
}
export { createCarrot as create }
