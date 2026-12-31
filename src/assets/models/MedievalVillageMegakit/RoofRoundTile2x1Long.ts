import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 628
export const colliderDesc = boxCollider([-7.152557373046875e-7,0.6545894145965576,0.507179856300354], [2.1736528873443604,1.6627233028411865,0.9760943651199341])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTile2x1Long.glb'
export function createRoofRoundTile2x1Long() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTile2x1Long(), placements)
}
export { createRoofRoundTile2x1Long as create }
