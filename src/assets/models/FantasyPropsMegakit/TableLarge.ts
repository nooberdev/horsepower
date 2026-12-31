import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 986
export const colliderDesc = boxCollider([0,0.4079861454665661,0.006345599889755249], [1.4242464303970337,0.4067232795059681,0.5483311712741852])
export const url = '/assets/compiled/FantasyPropsMegakit/TableLarge.glb'
export function createTableLarge() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTableLarge(), placements)
}
export { createTableLarge as create }
