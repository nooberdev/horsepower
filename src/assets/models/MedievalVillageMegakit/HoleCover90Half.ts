import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 16
export const colliderDesc = boxCollider([0.5599100331203459,6.146728992462158e-7,-0.559910220456544], [0.5599103232486726,0.10508712753653526,0.5599102551217641])
export const url = '/assets/compiled/MedievalVillageMegakit/HoleCover90Half.glb'
export function createHoleCover90Half() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHoleCover90Half(), placements)
}
export { createHoleCover90Half as create }
