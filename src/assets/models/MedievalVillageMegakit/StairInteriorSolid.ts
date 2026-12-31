import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 306
export const colliderDesc = boxCollider([0,1.5048346351832151,-1.9969965368509293], [0.8843992948532104,1.522986190393567,2.354836329817772])
export const url = '/assets/compiled/MedievalVillageMegakit/StairInteriorSolid.glb'
export function createStairInteriorSolid() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairInteriorSolid(), placements)
}
export { createStairInteriorSolid as create }
