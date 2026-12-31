import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2256
export const colliderDesc = boxCollider([0.0020905137062072754,0.0780277200974524,-0.006462782621383667], [1.0257903933525085,0.08817396080121398,0.9934683740139008])
export const url = '/assets/compiled/StylizedNatureMegakit/RockPathSquareWide.glb'
export function createRockPathSquareWide() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRockPathSquareWide(), placements)
}
export { createRockPathSquareWide as create }
