import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1576
export const colliderDesc = boxCollider([-0.004715517163276672,0.413032379001379,0], [0.4211292713880539,0.4654639698565006,0.4541466534137726])
export const url = '/assets/compiled/FantasyPropsMegakit/CrateWooden.glb'
export function createCrateWooden() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCrateWooden(), placements)
}
export { createCrateWooden as create }
