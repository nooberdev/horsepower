import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 212
export const colliderDesc = boxCollider([-0.00007565878331661224,0.0667291686986573,-0.003395345062017441], [0.046940261498093605,0.06599441607249901,0.05393359437584877])
export const url = '/assets/compiled/FantasyPropsMegakit/Candle1.glb'
export function createCandle1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCandle1(), placements)
}
export { createCandle1 as create }
