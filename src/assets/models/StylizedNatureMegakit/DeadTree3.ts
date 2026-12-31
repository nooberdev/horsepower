import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5802
export const colliderDesc = boxCollider([-0.653782844543457,6.304638147354126,-0.1716710329055786], [3.193786859512329,6.640192747116089,3.2150295972824097])
export const url = '/assets/compiled/StylizedNatureMegakit/DeadTree3.glb'
export function createDeadTree3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDeadTree3(), placements)
}
export { createDeadTree3 as create }
