import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1584
export const colliderDesc = boxCollider([0,0.38025687642220873,0], [0.9378617405891418,0.37980355315085035,1.205949068069458])
export const url = '/assets/compiled/FantasyPropsMegakit/BedTwin2.glb'
export function createBedTwin2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBedTwin2(), placements)
}
export { createBedTwin2 as create }
