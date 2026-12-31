import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 108
export const colliderDesc = boxCollider([-0.00040578562766313553,0,-0.04880823194980621], [0.025226098485291004,0.00307985651306808,0.1312752664089203])
export const url = '/assets/compiled/FantasyPropsMegakit/TableFork.glb'
export function createTableFork() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTableFork(), placements)
}
export { createTableFork as create }
