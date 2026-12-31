import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 160
export const colliderDesc = boxCollider([-9.5367431640625e-7,1.7342334687709808,0.07513831555843353], [0.8041181564331055,0.7900554239749908,0.3417191654443741])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowWideFlat1.glb'
export function createWindowWideFlat1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowWideFlat1(), placements)
}
export { createWindowWideFlat1 as create }
