import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2240
export const colliderDesc = boxCollider([0.052126944065093994,0.5098561681807041,-0.05212634801864624], [1.052126705646515,0.6149433217942715,1.052126944065094])
export const url = '/assets/compiled/MedievalVillageMegakit/BalconySimpleCorner.glb'
export function createBalconySimpleCorner() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBalconySimpleCorner(), placements)
}
export { createBalconySimpleCorner as create }
