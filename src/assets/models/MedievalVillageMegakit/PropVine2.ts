import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 45
export const colliderDesc = boxCollider([0.19900426268577576,-0.8192465305328369,0.06221429258584976], [0.693056732416153,1.3012757301330566,0.10692226141691208])
export const url = '/assets/compiled/MedievalVillageMegakit/PropVine2.glb'
export function createPropVine2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropVine2(), placements)
}
export { createPropVine2 as create }
