import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1120
export const colliderDesc = boxCollider([-5.960464477539063e-8,0.5098561570048332,1.0011115372180939], [1.0000000596046448,0.6149433329701424,0.10314151644706726])
export const url = '/assets/compiled/MedievalVillageMegakit/BalconySimpleStraight.glb'
export function createBalconySimpleStraight() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBalconySimpleStraight(), placements)
}
export { createBalconySimpleStraight as create }
