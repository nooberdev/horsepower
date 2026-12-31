import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 136
export const colliderDesc = boxCollider([-0.04821544885635376,1.9168379306793213,0.32697251439094543], [1.1517418026924133,0.8235938549041748,0.23617765307426453])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersWideRoundOpen.glb'
export function createWindowShuttersWideRoundOpen() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersWideRoundOpen(), placements)
}
export { createWindowShuttersWideRoundOpen as create }
