import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 24
export const colliderDesc = boxCollider([0.1573073398321867,1.4999998211860657,-0.13982888124883175], [0.1665713358670473,1.4999999403953552,0.1840625498443842])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerInteriorBig.glb'
export function createCornerInteriorBig() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerInteriorBig(), placements)
}
export { createCornerInteriorBig as create }
