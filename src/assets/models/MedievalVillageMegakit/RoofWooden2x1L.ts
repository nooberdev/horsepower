import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 158
export const colliderDesc = boxCollider([-0.06446456909179688,0.4629817008972168,0.7389882802963257], [1.0644645690917969,0.6241774559020996,0.7801611423492432])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofWooden2x1L.glb'
export function createRoofWooden2x1L() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofWooden2x1L(), placements)
}
export { createRoofWooden2x1L as create }
