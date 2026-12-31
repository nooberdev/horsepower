import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 52
export const colliderDesc = boxCollider([1.1920928955078125e-7,0.4584686756134033,-0.7494957127173087], [1.0000001192092896,0.6037743091583252,0.7494957766930916])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofWooden2x1CenterMirror.glb'
export function createRoofWooden2x1CenterMirror() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofWooden2x1CenterMirror(), placements)
}
export { createRoofWooden2x1CenterMirror as create }
