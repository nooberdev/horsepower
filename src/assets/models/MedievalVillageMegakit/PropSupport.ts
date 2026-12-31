import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 16
export const colliderDesc = boxCollider([-5.960464477539063e-8,2.065707802772522,0.9000135362148285], [0.0993017703294754,0.8543184995651245,1.0181365311145782])
export const url = '/assets/compiled/MedievalVillageMegakit/PropSupport.glb'
export function createPropSupport() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropSupport(), placements)
}
export { createPropSupport as create }
