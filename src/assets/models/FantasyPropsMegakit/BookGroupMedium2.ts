import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 468
export const colliderDesc = boxCollider([-0.000019252300262451172,0.1470712199807167,-0.03427819162607193], [0.5522809624671936,0.14743977040052414,0.12374291568994522])
export const url = '/assets/compiled/FantasyPropsMegakit/BookGroupMedium2.glb'
export function createBookGroupMedium2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookGroupMedium2(), placements)
}
export { createBookGroupMedium2 as create }
