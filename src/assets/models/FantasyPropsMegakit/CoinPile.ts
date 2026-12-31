import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 960
export const colliderDesc = boxCollider([0.00033459439873695374,0.03326526132877916,0.00132858008146286], [0.09872790053486824,0.03674122097436339,0.07711734622716904])
export const url = '/assets/compiled/FantasyPropsMegakit/CoinPile.glb'
export function createCoinPile() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCoinPile(), placements)
}
export { createCoinPile as create }
