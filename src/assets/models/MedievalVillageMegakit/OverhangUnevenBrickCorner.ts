import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 420
export const colliderDesc = boxCollider([-0.449601411819458,1.558382272720337,0.44960111379623413], [1.550398588180542,1.558382272720337,1.5503988862037659])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangUnevenBrickCorner.glb'
export function createOverhangUnevenBrickCorner() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangUnevenBrickCorner(), placements)
}
export { createOverhangUnevenBrickCorner as create }
