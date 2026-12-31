import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 4028
export const colliderDesc = boxCollider([0,0.10590324830263853,0], [0.35689881443977356,0.12188864219933748,0.20708000659942627])
export const url = '/assets/compiled/FantasyPropsMegakit/FarmCrateApple.glb'
export function createFarmCrateApple() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createFarmCrateApple(), placements)
}
export { createFarmCrateApple as create }
