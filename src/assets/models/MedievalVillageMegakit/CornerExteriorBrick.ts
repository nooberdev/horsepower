import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3102
export const colliderDesc = boxCollider([-0.08760636299848557,1.5007223784923553,0.08878273516893387], [0.2653353288769722,1.5078134834766388,0.2879168912768364])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerExteriorBrick.glb'
export function createCornerExteriorBrick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerExteriorBrick(), placements)
}
export { createCornerExteriorBrick as create }
