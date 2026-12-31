import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5648
export const colliderDesc = boxCollider([0.20766425132751465,7.883136510848999,-0.5905969142913818], [4.178197145462036,8.218691110610962,4.206633806228638])
export const url = '/assets/compiled/StylizedNatureMegakit/DeadTree5.glb'
export function createDeadTree5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDeadTree5(), placements)
}
export { createDeadTree5 as create }
