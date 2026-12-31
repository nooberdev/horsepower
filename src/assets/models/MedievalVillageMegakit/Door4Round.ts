import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1228
export const colliderDesc = boxCollider([0.5142482779920101,1.19446861743927,-0.012914516031742096], [0.5573547817766666,1.1613789796829224,0.10467315465211868])
export const url = '/assets/compiled/MedievalVillageMegakit/Door4Round.glb'
export function createDoor4Round() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor4Round(), placements)
}
export { createDoor4Round as create }
