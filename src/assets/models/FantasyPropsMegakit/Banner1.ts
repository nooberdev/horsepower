import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 448
export const colliderDesc = boxCollider([0.805746183876181,-0.3526057004928589,0.00232560932636261], [0.8065538544615265,1.196113109588623,0.0952850952744484])
export const url = '/assets/compiled/FantasyPropsMegakit/Banner1.glb'
export function createBanner1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBanner1(), placements)
}
export { createBanner1 as create }
