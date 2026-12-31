import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 44
export const colliderDesc = boxCollider([0.03341352939605713,0.10022139549255371,-0.016979306936264038], [2.0684903860092163,0.7335923910140991,0.7352305352687836])
export const url = '/assets/compiled/MedievalVillageMegakit/PropVine9.glb'
export function createPropVine9() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropVine9(), placements)
}
export { createPropVine9 as create }
