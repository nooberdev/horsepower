import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 379
export const colliderDesc = boxCollider([-0.104153573513031,0.5595740270800889,-0.017619088292121887], [0.3981446623802185,0.5723662185482681,0.38194288313388824])
export const url = '/assets/compiled/StylizedNatureMegakit/Clover1.glb'
export function createClover1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createClover1(), placements)
}
export { createClover1 as create }
