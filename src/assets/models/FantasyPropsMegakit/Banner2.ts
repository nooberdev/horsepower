import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 429
export const colliderDesc = boxCollider([0.805746183876181,-0.1950334906578064,0.00232560932636261], [0.8065538544615265,1.0385408997535706,0.0952850952744484])
export const url = '/assets/compiled/FantasyPropsMegakit/Banner2.glb'
export function createBanner2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBanner2(), placements)
}
export { createBanner2 as create }
