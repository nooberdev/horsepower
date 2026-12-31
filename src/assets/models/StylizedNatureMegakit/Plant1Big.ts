import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 360
export const colliderDesc = boxCollider([0.031942397356033325,1.1388589963316917,-0.059474170207977295], [0.9032683670520782,1.1738829985260963,0.9770146012306213])
export const url = '/assets/compiled/StylizedNatureMegakit/Plant1Big.glb'
export function createPlant1Big() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPlant1Big(), placements)
}
export { createPlant1Big as create }
