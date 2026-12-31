import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2480
export const colliderDesc = boxCollider([-5.960464477539063e-8,0.45241591334342957,1.4901161193847656e-8], [0.3490155041217804,0.4489791691303253,0.3490154892206192])
export const url = '/assets/compiled/FantasyPropsMegakit/BarrelApples.glb'
export function createBarrelApples() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBarrelApples(), placements)
}
export { createBarrelApples as create }
