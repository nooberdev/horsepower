import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 82
export const colliderDesc = boxCollider([-0.015259802341461182,-0.8192465454339981,0.064773790538311], [0.7678794860839844,1.3012757152318954,0.10948175936937332])
export const url = '/assets/compiled/MedievalVillageMegakit/PropVine1.glb'
export function createPropVine1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropVine1(), placements)
}
export { createPropVine1 as create }
