import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 900
export const colliderDesc = boxCollider([0.033946216106414795,0.5561981275677681,0.008181244134902954], [0.9574223756790161,0.7908928319811821,0.9825704395771027])
export const url = '/assets/compiled/StylizedNatureMegakit/BushCommon.glb'
export function createBushCommon() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBushCommon(), placements)
}
export { createBushCommon as create }
