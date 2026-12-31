import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 112
export const colliderDesc = boxCollider([-0.04564675688743591,0.17702780291438103,-0.16944092512130737], [0.6554100215435028,0.1267162747681141,0.6810870170593262])
export const url = '/assets/compiled/StylizedNatureMegakit/Plant7Big.glb'
export function createPlant7Big() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPlant7Big(), placements)
}
export { createPlant7Big as create }
