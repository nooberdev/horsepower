import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5738
export const colliderDesc = boxCollider([-0.0004905462265014648,0.6483057313598692,-0.000022545456886291504], [0.36613351106643677,0.6562527841888368,0.36564286053180695])
export const url = '/assets/compiled/FantasyPropsMegakit/CandleStickStand.glb'
export function createCandleStickStand() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCandleStickStand(), placements)
}
export { createCandleStickStand as create }
