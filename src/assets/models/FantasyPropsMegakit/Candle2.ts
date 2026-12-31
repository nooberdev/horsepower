import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 210
export const colliderDesc = boxCollider([0.0004340223968029022,0.12785423721652478,-0.0010805465281009674], [0.04720001295208931,0.1255652216495946,0.04877212271094322])
export const url = '/assets/compiled/FantasyPropsMegakit/Candle2.glb'
export function createCandle2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCandle2(), placements)
}
export { createCandle2 as create }
