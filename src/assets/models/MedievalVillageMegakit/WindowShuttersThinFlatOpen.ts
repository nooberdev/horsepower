import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 96
export const colliderDesc = boxCollider([-0.01646164059638977,1.805341362953186,0.3250708058476448], [0.6770029962062836,0.7120972871780396,0.18853693455457687])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersThinFlatOpen.glb'
export function createWindowShuttersThinFlatOpen() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersThinFlatOpen(), placements)
}
export { createWindowShuttersThinFlatOpen as create }
