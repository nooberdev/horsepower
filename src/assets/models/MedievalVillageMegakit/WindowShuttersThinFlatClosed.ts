import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 96
export const colliderDesc = boxCollider([0.0072406381368637085,1.8052598237991333,0.23886915296316147], [0.4258873015642166,0.7120157480239868,0.06788478046655655])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersThinFlatClosed.glb'
export function createWindowShuttersThinFlatClosed() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersThinFlatClosed(), placements)
}
export { createWindowShuttersThinFlatClosed as create }
