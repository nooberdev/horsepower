import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1540
export const colliderDesc = boxCollider([0,0.358008436858654,0], [0.1332807093858719,0.5660858228802681,0.032698988914489746])
export const url = '/assets/compiled/FantasyPropsMegakit/SwordBronze.glb'
export function createSwordBronze() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSwordBronze(), placements)
}
export { createSwordBronze as create }
