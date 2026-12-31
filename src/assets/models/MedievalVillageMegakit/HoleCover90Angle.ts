import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 20
export const colliderDesc = boxCollider([0.05991017818450928,4.209578037261963e-7,-0.05991017818450928], [1.0599102973937988,0.10508732125163078,1.0599102973937988])
export const url = '/assets/compiled/MedievalVillageMegakit/HoleCover90Angle.glb'
export function createHoleCover90Angle() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHoleCover90Angle(), placements)
}
export { createHoleCover90Angle as create }
