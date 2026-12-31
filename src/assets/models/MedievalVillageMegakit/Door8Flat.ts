import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 986
export const colliderDesc = boxCollider([0.5126699768006802,1.084868848323822,-0.007973499596118927], [0.5589330829679966,1.0496435761451721,0.09973212331533432])
export const url = '/assets/compiled/MedievalVillageMegakit/Door8Flat.glb'
export function createDoor8Flat() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor8Flat(), placements)
}
export { createDoor8Flat as create }
