import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 132
export const colliderDesc = boxCollider([0,0.5098561570048332,1.0011115372180939], [1.0000003576278687,0.6149433329701424,0.10314151644706726])
export const url = '/assets/compiled/MedievalVillageMegakit/BalconyCrossStraight.glb'
export function createBalconyCrossStraight() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBalconyCrossStraight(), placements)
}
export { createBalconyCrossStraight as create }
