import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5680
export const colliderDesc = boxCollider([-2.9802322387695312e-8,-0.6928990483283997,0], [0.6512573659420013,0.7288160920143127,0.651257336139679])
export const url = '/assets/compiled/FantasyPropsMegakit/Chandelier.glb'
export function createChandelier() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChandelier(), placements)
}
export { createChandelier as create }
