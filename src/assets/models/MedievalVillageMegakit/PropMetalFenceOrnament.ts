import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3988
export const colliderDesc = boxCollider([0.002842247486114502,1.4261905550956726,3.725290298461914e-9], [0.9761559963226318,1.4261906743049622,0.07802899554371834])
export const url = '/assets/compiled/MedievalVillageMegakit/PropMetalFenceOrnament.glb'
export function createPropMetalFenceOrnament() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropMetalFenceOrnament(), placements)
}
export { createPropMetalFenceOrnament as create }
