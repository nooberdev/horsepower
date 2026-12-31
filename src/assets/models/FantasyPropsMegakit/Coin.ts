import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 304
export const colliderDesc = boxCollider([0,0,6.984919309616089e-10], [0.03412656486034393,0.03412656858563423,0.007252985378727317])
export const url = '/assets/compiled/FantasyPropsMegakit/Coin.glb'
export function createCoin() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCoin(), placements)
}
export { createCoin as create }
