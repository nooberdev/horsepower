import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 222
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5613443851470947,0.46141747385263443], [1.0000000596046448,1.5613443851470947,0.6614175662398338])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangPlasterShort.glb'
export function createOverhangPlasterShort() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangPlasterShort(), placements)
}
export { createOverhangPlasterShort as create }
