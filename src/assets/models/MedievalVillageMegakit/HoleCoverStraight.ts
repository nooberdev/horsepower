import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 12
export const colliderDesc = boxCollider([-5.960464477539063e-8,4.0978193283081055e-7,-1.0000002086162567], [1.0000000596046448,0.10508692264556885,0.11982026696205139])
export const url = '/assets/compiled/MedievalVillageMegakit/HoleCoverStraight.glb'
export function createHoleCoverStraight() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHoleCoverStraight(), placements)
}
export { createHoleCoverStraight as create }
