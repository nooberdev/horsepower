import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3936
export const colliderDesc = boxCollider([-0.5965170562267303,1.3120139662642032,0], [1.5102722942829132,1.3159128602128476,0.5298508405685425])
export const url = '/assets/compiled/FantasyPropsMegakit/StallCartEmpty.glb'
export function createStallCartEmpty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStallCartEmpty(), placements)
}
export { createStallCartEmpty as create }
