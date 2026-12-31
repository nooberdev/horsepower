import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 45
export const colliderDesc = boxCollider([-1.1920928955078125e-7,0.49999999999999983,0.0003356337547302246], [1.0000001192092896,0.5000000000000002,1.0003357529640198])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorPlatform45Clean.glb'
export function createStairsExteriorPlatform45Clean() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorPlatform45Clean(), placements)
}
export { createStairsExteriorPlatform45Clean as create }
