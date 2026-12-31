import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2528
export const colliderDesc = boxCollider([0.002972126007080078,0.2307816714164801,0.0021991729736328125], [0.22116470336914062,0.23162666260031983,0.06817913055419922])
export const url = '/assets/compiled/FantasyPropsMegakit/CandleStickTriple.glb'
export function createCandleStickTriple() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCandleStickTriple(), placements)
}
export { createCandleStickTriple as create }
