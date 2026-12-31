import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3744
export const colliderDesc = boxCollider([-0.046635836362838745,0.04829688183963299,0.04747854173183441], [0.5351455509662628,0.04357651062309742,0.45387084782123566])
export const url = '/assets/compiled/FantasyPropsMegakit/ChainCoil.glb'
export function createChainCoil() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChainCoil(), placements)
}
export { createChainCoil as create }
