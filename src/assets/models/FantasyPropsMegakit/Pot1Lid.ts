import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1292
export const colliderDesc = boxCollider([0,0.11762300133705139,0], [0.2696574032306671,0.14023122191429138,0.24300943315029144])
export const url = '/assets/compiled/FantasyPropsMegakit/Pot1Lid.glb'
export function createPot1Lid() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPot1Lid(), placements)
}
export { createPot1Lid as create }
