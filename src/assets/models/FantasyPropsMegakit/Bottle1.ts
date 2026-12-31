import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 312
export const colliderDesc = boxCollider([0.0005928780883550644,0.18390902684768662,0], [0.056371646001935005,0.18233329249778762,0.05644479766488075])
export const url = '/assets/compiled/FantasyPropsMegakit/Bottle1.glb'
export function createBottle1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBottle1(), placements)
}
export { createBottle1 as create }
