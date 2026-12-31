import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 470
export const colliderDesc = boxCollider([0.5137433372437954,1.192207932472229,0.0027925800532102585], [0.5600064434111118,1.1591182947158813,0.06035013683140278])
export const url = '/assets/compiled/MedievalVillageMegakit/Door1Round.glb'
export function createDoor1Round() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor1Round(), placements)
}
export { createDoor1Round as create }
