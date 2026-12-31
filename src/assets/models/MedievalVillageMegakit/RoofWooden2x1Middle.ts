import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 24
export const colliderDesc = boxCollider([2.9802322387695312e-8,0.9932746887207031,0], [0.9999999701976776,0.06896829605102539,1])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofWooden2x1Middle.glb'
export function createRoofWooden2x1Middle() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofWooden2x1Middle(), placements)
}
export { createRoofWooden2x1Middle as create }
