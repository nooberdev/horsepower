import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 94
export const colliderDesc = boxCollider([0.007355310022830963,0.010418921709060669,0.00008466094732284546], [0.19770488888025284,0.12244457006454468,0.10844399780035019])
export const url = '/assets/compiled/MedievalVillageMegakit/PropBrick2.glb'
export function createPropBrick2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropBrick2(), placements)
}
export { createPropBrick2 as create }
