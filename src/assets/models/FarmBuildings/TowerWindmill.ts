import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 7827
export const colliderDesc = boxCollider([0.014125466346740723,5.673068307340145,-0.09040558338165283], [3.9618345499038696,5.706633307039738,2.4952985048294067])
export const url = '/assets/compiled/FarmBuildings/TowerWindmill.glb'
export function createTowerWindmill() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTowerWindmill(), placements)
}
export { createTowerWindmill as create }
