import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 54
export const colliderDesc = boxCollider([-0.0074808490462601185,0,-0.060821838676929474], [0.020829686429351568,0.00307985651306808,0.14328887313604355])
export const url = '/assets/compiled/FantasyPropsMegakit/TableKnife.glb'
export function createTableKnife() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTableKnife(), placements)
}
export { createTableKnife as create }
