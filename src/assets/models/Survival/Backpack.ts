import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1748
export const colliderDesc = boxCollider([0,0.09494000673294067,0.24385222792625427], [1.6714330911636353,1.5596581101417542,0.872835785150528])
export const url = '/assets/compiled/Survival/Backpack.glb'
export function createBackpack() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBackpack(), placements)
}
export { createBackpack as create }
