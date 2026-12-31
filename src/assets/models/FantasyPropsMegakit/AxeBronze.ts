import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 826
export const colliderDesc = boxCollider([-0.048635970801115036,0.032851800322532654,-1.862645149230957e-9], [0.1472315527498722,0.4134630411863327,0.023007556796073914])
export const url = '/assets/compiled/FantasyPropsMegakit/AxeBronze.glb'
export function createAxeBronze() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createAxeBronze(), placements)
}
export { createAxeBronze as create }
