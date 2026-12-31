import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 18
export const colliderDesc = boxCollider([0.9577257633209229,4.209578037261963e-7,-0.05991017818450928], [0.16209471225738525,0.10508732125163078,1.0599102973937988])
export const url = '/assets/compiled/MedievalVillageMegakit/HoleCover90Stairs.glb'
export function createHoleCover90Stairs() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHoleCover90Stairs(), placements)
}
export { createHoleCover90Stairs as create }
