import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 38
export const colliderDesc = boxCollider([0,-0.19149950332939625,-0.010806024074554443], [1,0.13293263129889965,1.0108060240745544])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangRoofPlaster.glb'
export function createOverhangRoofPlaster() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangRoofPlaster(), placements)
}
export { createOverhangRoofPlaster as create }
