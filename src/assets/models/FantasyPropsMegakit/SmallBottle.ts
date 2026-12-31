import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 130
export const colliderDesc = boxCollider([-3.380700945854187e-7,0.05972979590296745,-1.555308699607849e-7], [0.030211792327463627,0.05972979590296745,0.024608329869806767])
export const url = '/assets/compiled/FantasyPropsMegakit/SmallBottle.glb'
export function createSmallBottle() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSmallBottle(), placements)
}
export { createSmallBottle as create }
