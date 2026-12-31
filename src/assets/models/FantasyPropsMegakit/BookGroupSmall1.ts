import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 104
export const colliderDesc = boxCollider([-0.02827209234237671,0.14461434516124427,-0.008062716573476791], [0.14466643333435059,0.14913012948818505,0.11279338225722313])
export const url = '/assets/compiled/FantasyPropsMegakit/BookGroupSmall1.glb'
export function createBookGroupSmall1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookGroupSmall1(), placements)
}
export { createBookGroupSmall1 as create }
