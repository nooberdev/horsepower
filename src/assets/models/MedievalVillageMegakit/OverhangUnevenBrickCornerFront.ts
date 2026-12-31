import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 60
export const colliderDesc = boxCollider([-0.441215455532074,1.558382272720337,0.4412155747413635], [1.5587847828865051,1.558382272720337,1.558785617351532])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangUnevenBrickCornerFront.glb'
export function createOverhangUnevenBrickCornerFront() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangUnevenBrickCornerFront(), placements)
}
export { createOverhangUnevenBrickCornerFront as create }
