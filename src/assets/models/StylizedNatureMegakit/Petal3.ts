import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 15
export const colliderDesc = boxCollider([-0.0052526891231536865,0.0947426999911869,0.02973228693008423], [0.30974188446998596,0.09474249230770226,0.3031829595565796])
export const url = '/assets/compiled/StylizedNatureMegakit/Petal3.glb'
export function createPetal3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPetal3(), placements)
}
export { createPetal3 as create }
