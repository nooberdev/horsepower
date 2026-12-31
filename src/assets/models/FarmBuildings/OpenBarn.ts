import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1612
export const colliderDesc = boxCollider([0.0325549840927124,2.3726805653132033,0], [2.8718780279159546,2.3717275653325487,3.091020107269287])
export const url = '/assets/compiled/FarmBuildings/OpenBarn.glb'
export function createOpenBarn() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOpenBarn(), placements)
}
export { createOpenBarn as create }
