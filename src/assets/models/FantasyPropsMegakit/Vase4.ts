import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 598
export const colliderDesc = boxCollider([0,0.24351147701963782,0], [0.17981727421283722,0.24272905895486474,0.17981727421283722])
export const url = '/assets/compiled/FantasyPropsMegakit/Vase4.glb'
export function createVase4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createVase4(), placements)
}
export { createVase4 as create }
