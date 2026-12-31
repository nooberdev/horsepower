import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 8
export const colliderDesc = boxCollider([-0.04585363873047754,2.9999990463256836,0.045853873365558684], [0.04639135143952444,0.11676359176635742,0.046391519135795534])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerExteriorTopOnly.glb'
export function createCornerExteriorTopOnly() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerExteriorTopOnly(), placements)
}
export { createCornerExteriorTopOnly as create }
