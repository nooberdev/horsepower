import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 248
export const colliderDesc = boxCollider([0,1.5613443851470947,-0.1107943058013916], [1.000000238418579,1.5613443851470947,0.2032410204410553])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterWoodGrid.glb'
export function createWallPlasterWoodGrid() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterWoodGrid(), placements)
}
export { createWallPlasterWoodGrid as create }
