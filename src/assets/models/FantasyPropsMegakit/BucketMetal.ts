import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 540
export const colliderDesc = boxCollider([0,0.1773015595972538,0.017739608883857727], [0.24270111322402954,0.1825231872498989,0.22451747953891754])
export const url = '/assets/compiled/FantasyPropsMegakit/BucketMetal.glb'
export function createBucketMetal() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBucketMetal(), placements)
}
export { createBucketMetal as create }
