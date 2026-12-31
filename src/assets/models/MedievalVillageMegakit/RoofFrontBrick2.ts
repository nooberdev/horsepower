import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 78
export const colliderDesc = boxCollider([-0.028685033321380615,0.754343792796135,0.040667176246643066], [1.3035586476325989,0.8874311000108719,0.37563174962997437])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofFrontBrick2.glb'
export function createRoofFrontBrick2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofFrontBrick2(), placements)
}
export { createRoofFrontBrick2 as create }
