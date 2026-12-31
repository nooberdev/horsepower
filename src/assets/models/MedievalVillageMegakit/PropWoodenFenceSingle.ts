import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 40
export const colliderDesc = boxCollider([0.0005990862846374512,0.3908020071685314,3.3527612686157227e-8], [1.032049834728241,0.41905452683568,0.05991000309586525])
export const url = '/assets/compiled/MedievalVillageMegakit/PropWoodenFenceSingle.glb'
export function createPropWoodenFenceSingle() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropWoodenFenceSingle(), placements)
}
export { createPropWoodenFenceSingle as create }
