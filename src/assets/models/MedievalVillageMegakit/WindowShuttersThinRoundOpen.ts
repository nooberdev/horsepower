import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 112
export const colliderDesc = boxCollider([-0.01643344759941101,1.852455496788025,0.24726112186908722], [0.8031390607357025,0.7592114210128784,0.1882440596818924])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersThinRoundOpen.glb'
export function createWindowShuttersThinRoundOpen() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersThinRoundOpen(), placements)
}
export { createWindowShuttersThinRoundOpen as create }
