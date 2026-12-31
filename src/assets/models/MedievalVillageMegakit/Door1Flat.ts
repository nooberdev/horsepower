import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 314
export const colliderDesc = boxCollider([0.5126699768006802,1.0850850939750671,0.0027925800532102585], [0.5589330829679966,1.0498598217964172,0.06035013683140278])
export const url = '/assets/compiled/MedievalVillageMegakit/Door1Flat.glb'
export function createDoor1Flat() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor1Flat(), placements)
}
export { createDoor1Flat as create }
