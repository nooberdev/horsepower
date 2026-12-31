import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 32
export const colliderDesc = boxCollider([0.01012641191482544,0.3908020071685314,-2.7939677238464355e-8], [1.022522509098053,0.41905452683568,0.05517863295972347])
export const url = '/assets/compiled/MedievalVillageMegakit/PropWoodenFenceExtension1.glb'
export function createPropWoodenFenceExtension1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropWoodenFenceExtension1(), placements)
}
export { createPropWoodenFenceExtension1 as create }
