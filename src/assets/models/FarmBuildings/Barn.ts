import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2910
export const colliderDesc = boxCollider([0.0010690689086914062,3.0062959359493107,0.12195944786071777], [3.8634469509124756,3.004318936029449,4.111223459243774])
export const url = '/assets/compiled/FarmBuildings/Barn.glb'
export function createBarn() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBarn(), placements)
}
export { createBarn as create }
