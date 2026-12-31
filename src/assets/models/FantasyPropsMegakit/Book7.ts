import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 724
export const colliderDesc = boxCollider([-0.007788702845573425,0,0], [0.12350313365459442,0.03394145146012306,0.1666259914636612])
export const url = '/assets/compiled/FantasyPropsMegakit/Book7.glb'
export function createBook7() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBook7(), placements)
}
export { createBook7 as create }
