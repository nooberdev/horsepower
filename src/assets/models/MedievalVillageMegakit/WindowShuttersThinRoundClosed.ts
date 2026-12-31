import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 112
export const colliderDesc = boxCollider([0.005018681287765503,1.852455496788025,0.22034980356693268], [0.4337014853954315,0.7592114210128784,0.06788478791713715])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersThinRoundClosed.glb'
export function createWindowShuttersThinRoundClosed() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersThinRoundClosed(), placements)
}
export { createWindowShuttersThinRoundClosed as create }
