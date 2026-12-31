import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 6188
export const colliderDesc = boxCollider([0.5150600038468838,1.192083716392517,-0.0032317042350769043], [0.5577244199812412,1.1637448072433472,0.13045018911361694])
export const url = '/assets/compiled/MedievalVillageMegakit/Door2Round.glb'
export function createDoor2Round() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor2Round(), placements)
}
export { createDoor2Round as create }
