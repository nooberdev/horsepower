import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 120
export const colliderDesc = boxCollider([-0.07402828335762024,0.4717610701918602,-0.07057833671569824], [0.6366954743862152,0.5067850723862648,0.6930137276649475])
export const url = '/assets/compiled/StylizedNatureMegakit/Plant1.glb'
export function createPlant1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPlant1(), placements)
}
export { createPlant1 as create }
