import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 15
export const colliderDesc = boxCollider([0.015936046838760376,0.11803034693002701,-0.013593986630439758], [0.3366076648235321,0.11803034693002701,0.3155473619699478])
export const url = '/assets/compiled/StylizedNatureMegakit/Petal2.glb'
export function createPetal2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPetal2(), placements)
}
export { createPetal2 as create }
