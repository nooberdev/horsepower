import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 6265
export const colliderDesc = boxCollider([-0.038747310638427734,3.3896205872297287,0.06433796882629395], [2.1557114124298096,3.6323926001787186,2.2888569831848145])
export const url = '/assets/compiled/StylizedNatureMegakit/CommonTree1.glb'
export function createCommonTree1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCommonTree1(), placements)
}
export { createCommonTree1 as create }
