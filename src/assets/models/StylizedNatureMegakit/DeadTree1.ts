import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 6169
export const colliderDesc = boxCollider([0.48214423656463623,4.412184000015259,-0.02916586399078369], [3.0744680166244507,4.747738599777222,2.87433397769928])
export const url = '/assets/compiled/StylizedNatureMegakit/DeadTree1.glb'
export function createDeadTree1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDeadTree1(), placements)
}
export { createDeadTree1 as create }
