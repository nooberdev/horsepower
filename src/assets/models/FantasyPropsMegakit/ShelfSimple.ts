import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 480
export const colliderDesc = boxCollider([-0.0005778074264526367,-0.04670870676636696,0.18967431783676147], [0.5919269323348999,0.1543605588376522,0.14614298939704895])
export const url = '/assets/compiled/FantasyPropsMegakit/ShelfSimple.glb'
export function createShelfSimple() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createShelfSimple(), placements)
}
export { createShelfSimple as create }
