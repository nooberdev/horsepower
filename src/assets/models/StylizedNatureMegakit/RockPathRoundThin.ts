import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2254
export const colliderDesc = boxCollider([0.03160262107849121,0.04630659148097038,-0.04149830341339111], [0.7286755442619324,0.055168647319078445,1.0446031093597412])
export const url = '/assets/compiled/StylizedNatureMegakit/RockPathRoundThin.glb'
export function createRockPathRoundThin() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRockPathRoundThin(), placements)
}
export { createRockPathRoundThin as create }
