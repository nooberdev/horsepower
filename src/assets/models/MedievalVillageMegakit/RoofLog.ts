import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 164
export const colliderDesc = boxCollider([-0.011854231357574463,4.542198181152344,0], [0.5744652152061462,0.6934733390808105,5.347897529602051])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofLog.glb'
export function createRoofLog() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofLog(), placements)
}
export { createRoofLog as create }
