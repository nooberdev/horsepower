import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1793
export const colliderDesc = boxCollider([0.011750668287277222,0.07802771963179111,-0.008791476488113403], [0.779940277338028,0.08817396126687527,0.9934683740139008])
export const url = '/assets/compiled/StylizedNatureMegakit/RockPathSquareThin.glb'
export function createRockPathSquareThin() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRockPathSquareThin(), placements)
}
export { createRockPathSquareThin as create }
