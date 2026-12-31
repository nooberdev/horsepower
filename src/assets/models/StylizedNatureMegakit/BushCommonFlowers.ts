import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1368
export const colliderDesc = boxCollider([0.033946216106414795,0.5561981275677681,0.008181244134902954], [0.9574223756790161,0.7908928319811821,0.9825704395771027])
export const url = '/assets/compiled/StylizedNatureMegakit/BushCommonFlowers.glb'
export function createBushCommonFlowers() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBushCommonFlowers(), placements)
}
export { createBushCommonFlowers as create }
