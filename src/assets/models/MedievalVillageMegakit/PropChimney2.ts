import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 130
export const colliderDesc = boxCollider([-0.02711080014705658,1.5000000291038305,1.4901161193847656e-8], [0.4728892594575882,1.4999999708961695,0.49400855600833893])
export const url = '/assets/compiled/MedievalVillageMegakit/PropChimney2.glb'
export function createPropChimney2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropChimney2(), placements)
}
export { createPropChimney2 as create }
