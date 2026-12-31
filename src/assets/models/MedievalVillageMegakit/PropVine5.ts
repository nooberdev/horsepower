import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 117
export const colliderDesc = boxCollider([-0.16781044006347656,-0.4619610905647278,-0.4612453132867813], [1.1505422592163086,1.4928598999977112,0.5629197210073471])
export const url = '/assets/compiled/MedievalVillageMegakit/PropVine5.glb'
export function createPropVine5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropVine5(), placements)
}
export { createPropVine5 as create }
