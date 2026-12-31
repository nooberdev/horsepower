import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1748
export const colliderDesc = boxCollider([-0.21559807658195496,0.02373682614415884,-0.03729547560214996], [0.6140036880970001,0.050877117551863194,0.4753827303647995])
export const url = '/assets/compiled/FantasyPropsMegakit/Rope3.glb'
export function createRope3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRope3(), placements)
}
export { createRope3 as create }
