import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 730
export const colliderDesc = boxCollider([-0.04582786560058594,0.0790704709943384,0], [0.13045883178710938,0.07760932319797575,0.0896759033203125])
export const url = '/assets/compiled/FantasyPropsMegakit/CandleStick.glb'
export function createCandleStick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCandleStick(), placements)
}
export { createCandleStick as create }
