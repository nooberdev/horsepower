import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 404
export const colliderDesc = boxCollider([0,0.25934472563676536,0.005013257265090942], [1.3883408308029175,0.2666068982798606,0.26713353395462036])
export const url = '/assets/compiled/FantasyPropsMegakit/Bench.glb'
export function createBench() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBench(), placements)
}
export { createBench as create }
