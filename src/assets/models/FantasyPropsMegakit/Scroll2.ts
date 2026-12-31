import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 672
export const colliderDesc = boxCollider([0.0037502869963645935,0.0297683198004961,0.006399011239409447], [0.11647098511457443,0.029354704543948174,0.03183922357857227])
export const url = '/assets/compiled/FantasyPropsMegakit/Scroll2.glb'
export function createScroll2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createScroll2(), placements)
}
export { createScroll2 as create }
