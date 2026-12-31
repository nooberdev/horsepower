import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2676
export const colliderDesc = boxCollider([0,0.6224110790062696,0.018484875559806824], [0.679623007774353,0.6286997131537646,0.3704832047224045])
export const url = '/assets/compiled/FantasyPropsMegakit/BarrelHolder.glb'
export function createBarrelHolder() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBarrelHolder(), placements)
}
export { createBarrelHolder as create }
