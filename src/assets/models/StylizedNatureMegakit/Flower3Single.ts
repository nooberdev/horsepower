import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 285
export const colliderDesc = boxCollider([-0.027433693408966064,1.0157698607072234,-0.08195233345031738], [0.4533049464225769,1.034096815623343,0.43876802921295166])
export const url = '/assets/compiled/StylizedNatureMegakit/Flower3Single.glb'
export function createFlower3Single() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFlower3Single(), placements)
}
export { createFlower3Single as create }
