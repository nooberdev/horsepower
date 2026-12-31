import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 262
export const colliderDesc = boxCollider([0,0.6016430854797363,0.003579162061214447], [0.34666186571121216,0.6078153848648071,0.19674398750066757])
export const url = '/assets/compiled/FantasyPropsMegakit/NightstandShelf.glb'
export function createNightstandShelf() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createNightstandShelf(), placements)
}
export { createNightstandShelf as create }
