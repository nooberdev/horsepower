import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 119
export const colliderDesc = boxCollider([-0.0027953684329986572,-0.9656353294849396,-0.005357550457119942], [0.4050838053226471,0.9656352698802948,0.028377743437886238])
export const url = '/assets/compiled/FantasyPropsMegakit/Banner2Cloth.glb'
export function createBanner2Cloth() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBanner2Cloth(), placements)
}
export { createBanner2Cloth as create }
