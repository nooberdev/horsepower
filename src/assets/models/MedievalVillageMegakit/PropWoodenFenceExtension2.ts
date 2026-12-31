import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 28
export const colliderDesc = boxCollider([0.01913312077522278,0.3908020071685314,-2.7939677238464355e-8], [1.0135158002376556,0.41905452683568,0.05517863295972347])
export const url = '/assets/compiled/MedievalVillageMegakit/PropWoodenFenceExtension2.glb'
export function createPropWoodenFenceExtension2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropWoodenFenceExtension2(), placements)
}
export { createPropWoodenFenceExtension2 as create }
