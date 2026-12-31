import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 138
export const colliderDesc = boxCollider([-0.0027953684329986572,-1.1232074797153473,-0.005357550457119942], [0.4050838053226471,1.1232074201107025,0.028377743437886238])
export const url = '/assets/compiled/FantasyPropsMegakit/Banner1Cloth.glb'
export function createBanner1Cloth() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBanner1Cloth(), placements)
}
export { createBanner1Cloth as create }
