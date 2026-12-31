import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 268
export const colliderDesc = boxCollider([0.025670450180768967,0.08729867893271148,-0.0013401880860328674], [0.09604128822684288,0.09194147330708802,0.07339388132095337])
export const url = '/assets/compiled/FantasyPropsMegakit/Mug.glb'
export function createMug() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createMug(), placements)
}
export { createMug as create }
