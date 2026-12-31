import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1142
export const colliderDesc = boxCollider([0.5126253478229046,1.195105791091919,-0.007973499596118927], [0.5758212693035603,1.1620161533355713,0.09973212331533432])
export const url = '/assets/compiled/MedievalVillageMegakit/Door8Round.glb'
export function createDoor8Round() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoor8Round(), placements)
}
export { createDoor8Round as create }
