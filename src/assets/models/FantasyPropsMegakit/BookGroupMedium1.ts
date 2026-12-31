import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 416
export const colliderDesc = boxCollider([-0.011607855558395386,0.14530754717998207,-0.033910542726516724], [0.5313079655170441,0.14913012948818505,0.12374290823936462])
export const url = '/assets/compiled/FantasyPropsMegakit/BookGroupMedium1.glb'
export function createBookGroupMedium1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookGroupMedium1(), placements)
}
export { createBookGroupMedium1 as create }
