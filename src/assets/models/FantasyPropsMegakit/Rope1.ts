import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1748
export const colliderDesc = boxCollider([-0.006909489631652832,0.022058013826608658,-0.02861805260181427], [0.27869436144828796,0.0489293672144413,0.30315203964710236])
export const url = '/assets/compiled/FantasyPropsMegakit/Rope1.glb'
export function createRope1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRope1(), placements)
}
export { createRope1 as create }
