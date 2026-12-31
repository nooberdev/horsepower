import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 18
export const colliderDesc = boxCollider([-0.34999993443489075,0.06700902292871902,0.3499999901978299], [0.3500000536441803,0.06700899591302445,0.34999999788124114])
export const url = '/assets/compiled/MedievalVillageMegakit/PropExteriorBorderCorner.glb'
export function createPropExteriorBorderCorner() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropExteriorBorderCorner(), placements)
}
export { createPropExteriorBorderCorner as create }
