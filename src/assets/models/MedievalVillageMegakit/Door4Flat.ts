import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1044
export const colliderDesc = boxCollider([0.5126699768006802,1.081155002117157,-0.012914516031742096], [0.5589330829679966,1.045929729938507,0.10467315465211868])
export const url = '/assets/compiled/MedievalVillageMegakit/Door4Flat.glb'
export function createDoor4Flat() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor4Flat(), placements)
}
export { createDoor4Flat as create }
