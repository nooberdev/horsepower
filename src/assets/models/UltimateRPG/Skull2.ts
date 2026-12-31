import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1664
export const colliderDesc = boxCollider([-0.0358666330575943,0.16093294322490692,-0.03788264840841293], [0.42903776466846466,0.4637138992547989,0.2354009822010994])
export const url = '/assets/compiled/UltimateRPG/Skull2.glb'
export function createSkull2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSkull2(), placements)
}
export { createSkull2 as create }
