import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 458
export const colliderDesc = boxCollider([9.313225746154785e-9,0.12740905582904816,0], [0.059211241081357,0.12834222614765167,0.062258366495370865])
export const url = '/assets/compiled/FantasyPropsMegakit/Chalice.glb'
export function createChalice() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChalice(), placements)
}
export { createChalice as create }
