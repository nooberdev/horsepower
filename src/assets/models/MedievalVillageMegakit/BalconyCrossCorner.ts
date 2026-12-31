import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 264
export const colliderDesc = boxCollider([0.05212676525115967,0.5098561681807041,-0.052126288414001465], [1.0521268844604492,0.6149433217942715,1.0521270036697388])
export const url = '/assets/compiled/MedievalVillageMegakit/BalconyCrossCorner.glb'
export function createBalconyCrossCorner() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBalconyCrossCorner(), placements)
}
export { createBalconyCrossCorner as create }
