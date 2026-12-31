import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3500
export const colliderDesc = boxCollider([0.007331550121307373,0.0475332997739315,-0.061413466930389404], [1.0553070902824402,0.05641591176390648,1.0645182728767395])
export const url = '/assets/compiled/StylizedNatureMegakit/RockPathRoundWide.glb'
export function createRockPathRoundWide() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRockPathRoundWide(), placements)
}
export { createRockPathRoundWide as create }
