import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2858
export const colliderDesc = boxCollider([0.00020378828048706055,0.9284517224878073,0.00022149085998535156], [0.40425047278404236,0.9313396755605936,0.29230162501335144])
export const url = '/assets/compiled/FantasyPropsMegakit/Dummy.glb'
export function createDummy() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDummy(), placements)
}
export { createDummy as create }
