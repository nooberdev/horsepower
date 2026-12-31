import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 730
export const colliderDesc = boxCollider([-0.0010453015565872192,0.08025957897189073,0.011899372562766075], [0.11274666339159012,0.07955115780350752,0.05990980006754398])
export const url = '/assets/compiled/FantasyPropsMegakit/PouchLarge.glb'
export function createPouchLarge() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPouchLarge(), placements)
}
export { createPouchLarge as create }
