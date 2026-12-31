import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 208
export const colliderDesc = boxCollider([0.003216564655303955,1.507091297302395,-2.275040639564395], [0.8380898833274841,1.517496810760349,2.309769617393613])
export const url = '/assets/compiled/MedievalVillageMegakit/StairInteriorSimple.glb'
export function createStairInteriorSimple() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStairInteriorSimple(), placements)
}
export { createStairInteriorSimple as create }
