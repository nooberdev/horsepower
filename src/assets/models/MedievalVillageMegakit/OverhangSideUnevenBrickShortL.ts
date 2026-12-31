import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 294
export const colliderDesc = boxCollider([-0.9256305396556854,3.0583821535110474,0.40440063178539276], [0.2396661341190338,3.0583823919296265,0.718434527516365])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangSideUnevenBrickShortL.glb'
export function createOverhangSideUnevenBrickShortL() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangSideUnevenBrickShortL(), placements)
}
export { createOverhangSideUnevenBrickShortL as create }
