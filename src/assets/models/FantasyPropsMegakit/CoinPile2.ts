import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1062
export const colliderDesc = boxCollider([-0.030456576496362686,0.029478646218194626,0.0029318444430828094], [0.13936276361346245,0.029223826379165985,0.10008105263113976])
export const url = '/assets/compiled/FantasyPropsMegakit/CoinPile2.glb'
export function createCoinPile2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCoinPile2(), placements)
}
export { createCoinPile2 as create }
