import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1996
export const colliderDesc = boxCollider([0,1.6089778542518616,0.04082942008972168], [2.756538152694702,2.124696433544159,2.7807374000549316])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles4x4.glb'
export function createRoofRoundTiles4x4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles4x4(), placements)
}
export { createRoofRoundTiles4x4 as create }
