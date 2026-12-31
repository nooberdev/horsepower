import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 31
export const colliderDesc = boxCollider([-0.20983977615833282,-0.21979641914367676,0.04823167435824871], [0.5082864016294479,0.7940863370895386,0.07500826008617878])
export const url = '/assets/compiled/MedievalVillageMegakit/PropVine4.glb'
export function createPropVine4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropVine4(), placements)
}
export { createPropVine4 as create }
