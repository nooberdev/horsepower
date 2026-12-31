import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 712
export const colliderDesc = boxCollider([0,0,0.04782257800070511], [0.5919269323348999,0.17394767701625824,0.04786271030934586])
export const url = '/assets/compiled/FantasyPropsMegakit/PegRack.glb'
export function createPegRack() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPegRack(), placements)
}
export { createPegRack as create }
