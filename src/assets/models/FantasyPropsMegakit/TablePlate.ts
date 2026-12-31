import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 172
export const colliderDesc = boxCollider([0.0001119077205657959,0.00932383129838854,2.2351741790771484e-8], [0.16663943231105804,0.01007922028657049,0.16846606880426407])
export const url = '/assets/compiled/FantasyPropsMegakit/TablePlate.glb'
export function createTablePlate() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTablePlate(), placements)
}
export { createTablePlate as create }
