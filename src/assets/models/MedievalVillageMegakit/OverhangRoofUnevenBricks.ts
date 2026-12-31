import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 38
export const colliderDesc = boxCollider([0,-0.19149950332939625,-0.010806024074554443], [1,0.13293263129889965,1.0108060240745544])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangRoofUnevenBricks.glb'
export function createOverhangRoofUnevenBricks() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangRoofUnevenBricks(), placements)
}
export { createOverhangRoofUnevenBricks as create }
