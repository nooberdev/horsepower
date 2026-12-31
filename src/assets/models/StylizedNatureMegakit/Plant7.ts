import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 48
export const colliderDesc = boxCollider([0.07576650381088257,0.20386196672916412,0.017194628715515137], [0.5239177346229553,0.12475739419460297,0.4810605049133301])
export const url = '/assets/compiled/StylizedNatureMegakit/Plant7.glb'
export function createPlant7() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPlant7(), placements)
}
export { createPlant7 as create }
