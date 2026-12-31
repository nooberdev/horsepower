import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 642
export const colliderDesc = boxCollider([0.03113776445388794,1.1791490679606795,-0.015370190143585205], [0.5361441969871521,1.2095795506611466,0.38643237948417664])
export const url = '/assets/compiled/StylizedNatureMegakit/Flower4Single.glb'
export function createFlower4Single() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFlower4Single(), placements)
}
export { createFlower4Single as create }
