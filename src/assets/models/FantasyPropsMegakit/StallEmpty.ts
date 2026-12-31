import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1496
export const colliderDesc = boxCollider([0,1.3087734328582883,0.00541609525680542], [0.9224295020103455,1.3135913265869021,0.4661276340484619])
export const url = '/assets/compiled/FantasyPropsMegakit/StallEmpty.glb'
export function createStallEmpty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStallEmpty(), placements)
}
export { createStallEmpty as create }
