import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 615
export const colliderDesc = boxCollider([-0.07673409581184387,0.6295419023372233,-0.053993359208106995], [0.42556414008140564,0.6318926527164876,0.41831718385219574])
export const url = '/assets/compiled/StylizedNatureMegakit/Clover2.glb'
export function createClover2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createClover2(), placements)
}
export { createClover2 as create }
