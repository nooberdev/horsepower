import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2020
export const colliderDesc = boxCollider([-2.9802322387695312e-8,0.40493448462802917,-4.470348358154297e-8], [0.49455052614212036,0.4077664426295087,0.4719787687063217])
export const url = '/assets/compiled/FantasyPropsMegakit/Cauldron.glb'
export function createCauldron() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCauldron(), placements)
}
export { createCauldron as create }
