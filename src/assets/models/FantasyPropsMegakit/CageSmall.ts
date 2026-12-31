import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4588
export const colliderDesc = boxCollider([-0.006100103259086609,0.3601384777575731,0.017232075333595276], [0.4274372011423111,0.40258979611098766,0.4421380013227463])
export const url = '/assets/compiled/FantasyPropsMegakit/CageSmall.glb'
export function createCageSmall() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCageSmall(), placements)
}
export { createCageSmall as create }
