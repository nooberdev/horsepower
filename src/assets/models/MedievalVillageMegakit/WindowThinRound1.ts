import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 418
export const colliderDesc = boxCollider([0,1.8183864951133728,-0.07982790470123291], [0.44381028413772583,0.8023422360420227,0.1721944510936737])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowThinRound1.glb'
export function createWindowThinRound1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowThinRound1(), placements)
}
export { createWindowThinRound1 as create }
