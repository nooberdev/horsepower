import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1404
export const colliderDesc = boxCollider([0,0,0.08863860421115533], [0.30728819966316223,0.3104481101036072,0.08941219694679603])
export const url = '/assets/compiled/FantasyPropsMegakit/ShieldWooden.glb'
export function createShieldWooden() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createShieldWooden(), placements)
}
export { createShieldWooden as create }
