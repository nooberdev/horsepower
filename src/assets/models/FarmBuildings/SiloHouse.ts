import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2880
export const colliderDesc = boxCollider([-0.7518830299377441,4.485761009156704,0.09043353796005249], [2.669173002243042,4.533425010740757,1.7549964785575867])
export const url = '/assets/compiled/FarmBuildings/SiloHouse.glb'
export function createSiloHouse() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSiloHouse(), placements)
}
export { createSiloHouse as create }
