import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 10
export const colliderDesc = boxCollider([0,8.009374141693115e-7,-0.9999999701976776], [0.5,0.10508684441447258,0.11982002854347229])
export const url = '/assets/compiled/MedievalVillageMegakit/HoleCoverStraightHalf.glb'
export function createHoleCoverStraightHalf() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHoleCoverStraightHalf(), placements)
}
export { createHoleCoverStraightHalf as create }
