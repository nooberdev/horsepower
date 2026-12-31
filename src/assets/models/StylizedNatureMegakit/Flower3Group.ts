import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 755
export const colliderDesc = boxCollider([0.13063696026802063,0.992833960801363,-0.006198227405548096], [0.7442382872104645,1.0274175517261028,0.7955635190010071])
export const url = '/assets/compiled/StylizedNatureMegakit/Flower3Group.glb'
export function createFlower3Group() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFlower3Group(), placements)
}
export { createFlower3Group as create }
