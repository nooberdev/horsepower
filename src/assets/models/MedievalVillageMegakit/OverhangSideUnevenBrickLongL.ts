import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 292
export const colliderDesc = boxCollider([-0.9256305396556854,3.0583821535110474,0.842983290553093], [0.2396661341190338,3.0583823919296265,1.1570171862840652])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangSideUnevenBrickLongL.glb'
export function createOverhangSideUnevenBrickLongL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangSideUnevenBrickLongL(), placements)
}
export { createOverhangSideUnevenBrickLongL as create }
