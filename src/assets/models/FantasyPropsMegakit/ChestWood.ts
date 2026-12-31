import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2546
export const colliderDesc = boxCollider([-0.0004227161407470703,0.33491672575473785,0], [0.638023316860199,0.35761360824108124,0.3777054250240326])
export const url = '/assets/compiled/FantasyPropsMegakit/ChestWood.glb'
export function createChestWood() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createChestWood(), placements)
}
export { createChestWood as create }
