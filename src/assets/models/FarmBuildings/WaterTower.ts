import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2507
export const colliderDesc = boxCollider([0.07301551103591919,4.142731435596943,0], [1.266125500202179,4.2142994329333305,1.2447429895401])
export const url = '/assets/compiled/FarmBuildings/WaterTower.glb'
export function createWaterTower() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWaterTower(), placements)
}
export { createWaterTower as create }
