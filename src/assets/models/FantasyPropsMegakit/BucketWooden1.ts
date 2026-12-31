import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 976
export const colliderDesc = boxCollider([0.0009952932596206665,0.14710073854075745,-0.007712274789810181], [0.21696458756923676,0.14639438007725403,0.19172708690166473])
export const url = '/assets/compiled/FantasyPropsMegakit/BucketWooden1.glb'
export function createBucketWooden1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBucketWooden1(), placements)
}
export { createBucketWooden1 as create }
