import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1690
export const colliderDesc = boxCollider([-0.041122883558273315,1.1863865479826927,0.047613948583602905], [0.8902628719806671,1.2433841601014137,0.6837643682956696])
export const url = '/assets/compiled/StylizedNatureMegakit/Flower4Group.glb'
export function createFlower4Group() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFlower4Group(), placements)
}
export { createFlower4Group as create }
