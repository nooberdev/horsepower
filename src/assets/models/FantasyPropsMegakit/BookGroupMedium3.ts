import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 468
export const colliderDesc = boxCollider([-0.007388055324554443,0.14694140444044024,-0.03484753519296646], [0.520950973033905,0.1474397670244798,0.12374291568994522])
export const url = '/assets/compiled/FantasyPropsMegakit/BookGroupMedium3.glb'
export function createBookGroupMedium3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookGroupMedium3(), placements)
}
export { createBookGroupMedium3 as create }
