import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 52
export const colliderDesc = boxCollider([0,0.49999994039535495,-0.03862297534942627], [1.000000238418579,0.4999999403953555,1.0386229753494263])
export const url = '/assets/compiled/MedievalVillageMegakit/StairsExteriorNoFirstStep.glb'
export function createStairsExteriorNoFirstStep() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairsExteriorNoFirstStep(), placements)
}
export { createStairsExteriorNoFirstStep as create }
