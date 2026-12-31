import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4024
export const colliderDesc = boxCollider([0,3.108428567647934,0], [2.825260639190674,3.680386930704117,2.713549852371216])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofTowerRoundTiles.glb'
export function createRoofTowerRoundTiles() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofTowerRoundTiles(), placements)
}
export { createRoofTowerRoundTiles as create }
