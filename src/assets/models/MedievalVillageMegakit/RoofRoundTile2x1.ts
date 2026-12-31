import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 612
export const colliderDesc = boxCollider([0,0.9878772795200348,0.507179856300354], [1.6485117673873901,1.3294354379177094,0.9760943651199341])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTile2x1.glb'
export function createRoofRoundTile2x1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTile2x1(), placements)
}
export { createRoofRoundTile2x1 as create }
