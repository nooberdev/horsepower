import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1918
export const colliderDesc = boxCollider([0.010891348123550415,0.4373548626899719,0.0002228468656539917], [0.5903911292552948,1.263547122478485,0.21455256640911102])
export const url = '/assets/compiled/UltimateRPG/HammerDouble.glb'
export function createHammerDouble() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHammerDouble(), placements)
}
export { createHammerDouble as create }
