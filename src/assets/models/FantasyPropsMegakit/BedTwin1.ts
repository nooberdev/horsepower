import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1600
export const colliderDesc = boxCollider([0,0.4030051083100261,0], [0.9378617405891418,0.40255178503866773,1.205949068069458])
export const url = '/assets/compiled/FantasyPropsMegakit/BedTwin1.glb'
export function createBedTwin1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBedTwin1(), placements)
}
export { createBedTwin1 as create }
