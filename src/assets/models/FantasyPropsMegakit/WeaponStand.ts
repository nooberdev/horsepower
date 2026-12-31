import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2084
export const colliderDesc = boxCollider([0,0.5512843726901338,-0.003127560019493103], [0.6930983662605286,0.5546614528866485,0.4915705472230911])
export const url = '/assets/compiled/FantasyPropsMegakit/WeaponStand.glb'
export function createWeaponStand() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWeaponStand(), placements)
}
export { createWeaponStand as create }
